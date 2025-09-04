import { type Url, type InsertUrl, type Click, type InsertClick } from "@shared/schema";
import { randomUUID } from "crypto";
import { logger } from "./middleware/logger";

export interface IStorage {
  // URL operations
  createUrl(url: InsertUrl): Promise<Url>;
  getUrl(id: string): Promise<Url | undefined>;
  getUrlByShortCode(shortCode: string): Promise<Url | undefined>;
  getAllUrls(): Promise<Url[]>;
  updateUrl(id: string, updates: Partial<Url>): Promise<Url | undefined>;
  deleteUrl(id: string): Promise<boolean>;
  
  // Click operations
  createClick(click: InsertClick): Promise<Click>;
  getClicksForUrl(urlId: string): Promise<Click[]>;
  
  // Analytics
  getTotalClicks(): Promise<number>;
  getActiveUrls(): Promise<number>;
  getExpiredUrls(): Promise<Url[]>;
  
  // Utility
  isShortCodeUnique(shortCode: string): Promise<boolean>;
  cleanupExpiredUrls(): Promise<void>;
}

export class MemStorage implements IStorage {
  private urls: Map<string, Url>;
  private urlsByShortCode: Map<string, Url>;
  private clicks: Map<string, Click>;

  constructor() {
    this.urls = new Map();
    this.urlsByShortCode = new Map();
    this.clicks = new Map();
    
    // Start cleanup interval
    setInterval(() => this.cleanupExpiredUrls(), 60000); // Every minute
  }

  private generateShortCode(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  private async ensureUniqueShortCode(shortCode?: string): Promise<string> {
    let code = shortCode || this.generateShortCode();
    let attempts = 0;
    
    while (this.urlsByShortCode.has(code) && attempts < 100) {
      if (shortCode) {
        throw new Error('Custom shortcode already exists');
      }
      code = this.generateShortCode();
      attempts++;
    }
    
    if (attempts >= 100) {
      throw new Error('Unable to generate unique shortcode');
    }
    
    return code;
  }

  async createUrl(insertUrl: InsertUrl): Promise<Url> {
    logger.info('URL_CREATE_ATTEMPT', { originalUrl: insertUrl.originalUrl, customShortcode: insertUrl.shortCode });
    
    try {
      const id = randomUUID();
      const shortCode = await this.ensureUniqueShortCode(insertUrl.shortCode);
      const validityMinutes = insertUrl.validityMinutes || 30;
      const createdAt = new Date();
      const expiresAt = new Date(createdAt.getTime() + validityMinutes * 60 * 1000);
      
      const url: Url = {
        id,
        originalUrl: insertUrl.originalUrl,
        shortCode,
        customShortcode: !!insertUrl.shortCode,
        validityMinutes,
        createdAt,
        expiresAt,
        clicks: 0,
        isActive: true,
        tags: insertUrl.tags || null,
      };
      
      this.urls.set(id, url);
      this.urlsByShortCode.set(shortCode, url);
      
      logger.info('URL_CREATED', { 
        id, 
        shortCode, 
        originalUrl: insertUrl.originalUrl,
        expiresAt: expiresAt.toISOString(),
        validityMinutes 
      });
      
      return url;
    } catch (error) {
      logger.error('URL_CREATE_FAILED', { 
        originalUrl: insertUrl.originalUrl, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
      throw error;
    }
  }

  async getUrl(id: string): Promise<Url | undefined> {
    const url = this.urls.get(id);
    
    if (url) {
      logger.debug('URL_RETRIEVED', { id, shortCode: url.shortCode });
    } else {
      logger.warn('URL_NOT_FOUND', { id });
    }
    
    return url;
  }

  async getUrlByShortCode(shortCode: string): Promise<Url | undefined> {
    const url = this.urlsByShortCode.get(shortCode);
    
    if (url) {
      logger.debug('URL_RETRIEVED_BY_SHORTCODE', { shortCode, id: url.id });
      
      // Check if expired
      if (new Date() > url.expiresAt) {
        logger.warn('URL_ACCESS_EXPIRED', { shortCode, expiresAt: url.expiresAt.toISOString() });
        return undefined;
      }
    } else {
      logger.warn('URL_NOT_FOUND_BY_SHORTCODE', { shortCode });
    }
    
    return url;
  }

  async getAllUrls(): Promise<Url[]> {
    const urls = Array.from(this.urls.values());
    logger.debug('ALL_URLS_RETRIEVED', { count: urls.length });
    return urls.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateUrl(id: string, updates: Partial<Url>): Promise<Url | undefined> {
    const url = this.urls.get(id);
    
    if (!url) {
      logger.warn('URL_UPDATE_FAILED_NOT_FOUND', { id });
      return undefined;
    }
    
    const updatedUrl = { ...url, ...updates };
    this.urls.set(id, updatedUrl);
    
    // Update shortcode mapping if shortcode changed
    if (updates.shortCode && updates.shortCode !== url.shortCode) {
      this.urlsByShortCode.delete(url.shortCode);
      this.urlsByShortCode.set(updates.shortCode, updatedUrl);
    }
    
    logger.info('URL_UPDATED', { id, updates: Object.keys(updates) });
    return updatedUrl;
  }

  async deleteUrl(id: string): Promise<boolean> {
    const url = this.urls.get(id);
    
    if (!url) {
      logger.warn('URL_DELETE_FAILED_NOT_FOUND', { id });
      return false;
    }
    
    this.urls.delete(id);
    this.urlsByShortCode.delete(url.shortCode);
    
    // Delete associated clicks
    const clicksToDelete = Array.from(this.clicks.values()).filter(click => click.urlId === id);
    clicksToDelete.forEach(click => this.clicks.delete(click.id));
    
    logger.info('URL_DELETED', { id, shortCode: url.shortCode, deletedClicks: clicksToDelete.length });
    return true;
  }

  async createClick(insertClick: InsertClick): Promise<Click> {
    const id = randomUUID();
    const click: Click = {
      id,
      urlId: insertClick.urlId,
      clickedAt: new Date(),
      userAgent: insertClick.userAgent || null,
      ipAddress: insertClick.ipAddress || null,
      referer: insertClick.referer || null,
    };
    
    this.clicks.set(id, click);
    
    // Increment URL click count
    const url = this.urls.get(insertClick.urlId);
    if (url) {
      const updatedUrl = { ...url, clicks: url.clicks + 1 };
      this.urls.set(url.id, updatedUrl);
      this.urlsByShortCode.set(url.shortCode, updatedUrl);
    }
    
    logger.info('CLICK_RECORDED', { 
      clickId: id, 
      urlId: insertClick.urlId, 
      userAgent: insertClick.userAgent?.substring(0, 50),
      ipAddress: insertClick.ipAddress 
    });
    
    return click;
  }

  async getClicksForUrl(urlId: string): Promise<Click[]> {
    const clicks = Array.from(this.clicks.values()).filter(click => click.urlId === urlId);
    logger.debug('CLICKS_RETRIEVED', { urlId, count: clicks.length });
    return clicks.sort((a, b) => b.clickedAt.getTime() - a.clickedAt.getTime());
  }

  async getTotalClicks(): Promise<number> {
    const total = this.clicks.size;
    logger.debug('TOTAL_CLICKS_RETRIEVED', { total });
    return total;
  }

  async getActiveUrls(): Promise<number> {
    const now = new Date();
    const active = Array.from(this.urls.values()).filter(url => 
      url.isActive && url.expiresAt > now
    ).length;
    
    logger.debug('ACTIVE_URLS_RETRIEVED', { active });
    return active;
  }

  async getExpiredUrls(): Promise<Url[]> {
    const now = new Date();
    const expired = Array.from(this.urls.values()).filter(url => 
      url.expiresAt <= now
    );
    
    logger.debug('EXPIRED_URLS_RETRIEVED', { count: expired.length });
    return expired;
  }

  async isShortCodeUnique(shortCode: string): Promise<boolean> {
    const isUnique = !this.urlsByShortCode.has(shortCode);
    logger.debug('SHORTCODE_UNIQUENESS_CHECK', { shortCode, isUnique });
    return isUnique;
  }

  async cleanupExpiredUrls(): Promise<void> {
    const now = new Date();
    const expiredUrls = Array.from(this.urls.values()).filter(url => 
      url.expiresAt <= now && url.isActive
    );
    
    if (expiredUrls.length > 0) {
      for (const url of expiredUrls) {
        const updatedUrl = { ...url, isActive: false };
        this.urls.set(url.id, updatedUrl);
        this.urlsByShortCode.set(url.shortCode, updatedUrl);
      }
      
      logger.info('EXPIRED_URLS_CLEANUP', { 
        count: expiredUrls.length,
        expiredUrls: expiredUrls.map(u => ({ id: u.id, shortCode: u.shortCode }))
      });
    }
  }
}

export const storage = new MemStorage();
