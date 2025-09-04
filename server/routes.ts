import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { logger } from "./middleware/logger";
import { insertUrlSchema, insertClickSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Add logging middleware
  app.use(logger.middleware());

  // Create short URL
  app.post("/api/urls", async (req, res) => {
    const requestId = (req as any).requestId;
    
    try {
      logger.info('URL_CREATE_REQUEST', { body: req.body }, requestId);
      
      const validatedData = insertUrlSchema.parse(req.body);
      const url = await storage.createUrl(validatedData);
      
      logger.info('URL_CREATE_SUCCESS', { 
        id: url.id, 
        shortCode: url.shortCode,
        originalUrl: url.originalUrl 
      }, requestId);
      
      res.json(url);
    } catch (error) {
      logger.error('URL_CREATE_ERROR', { 
        error: error instanceof Error ? error.message : 'Unknown error',
        body: req.body 
      }, requestId);
      
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          message: "Validation error", 
          errors: error.errors 
        });
      } else {
        res.status(400).json({ 
          message: error instanceof Error ? error.message : "Failed to create URL" 
        });
      }
    }
  });

  // Get all URLs
  app.get("/api/urls", async (req, res) => {
    const requestId = (req as any).requestId;
    
    try {
      logger.info('URLS_LIST_REQUEST', {}, requestId);
      
      const urls = await storage.getAllUrls();
      
      logger.info('URLS_LIST_SUCCESS', { count: urls.length }, requestId);
      
      res.json(urls);
    } catch (error) {
      logger.error('URLS_LIST_ERROR', { 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }, requestId);
      
      res.status(500).json({ message: "Failed to fetch URLs" });
    }
  });

  // Get URL by ID
  app.get("/api/urls/:id", async (req, res) => {
    const requestId = (req as any).requestId;
    const { id } = req.params;
    
    try {
      logger.info('URL_GET_REQUEST', { id }, requestId);
      
      const url = await storage.getUrl(id);
      
      if (!url) {
        logger.warn('URL_GET_NOT_FOUND', { id }, requestId);
        res.status(404).json({ message: "URL not found" });
        return;
      }
      
      logger.info('URL_GET_SUCCESS', { id, shortCode: url.shortCode }, requestId);
      
      res.json(url);
    } catch (error) {
      logger.error('URL_GET_ERROR', { 
        id,
        error: error instanceof Error ? error.message : 'Unknown error' 
      }, requestId);
      
      res.status(500).json({ message: "Failed to fetch URL" });
    }
  });

  // Delete URL
  app.delete("/api/urls/:id", async (req, res) => {
    const requestId = (req as any).requestId;
    const { id } = req.params;
    
    try {
      logger.info('URL_DELETE_REQUEST', { id }, requestId);
      
      const deleted = await storage.deleteUrl(id);
      
      if (!deleted) {
        logger.warn('URL_DELETE_NOT_FOUND', { id }, requestId);
        res.status(404).json({ message: "URL not found" });
        return;
      }
      
      logger.info('URL_DELETE_SUCCESS', { id }, requestId);
      
      res.json({ message: "URL deleted successfully" });
    } catch (error) {
      logger.error('URL_DELETE_ERROR', { 
        id,
        error: error instanceof Error ? error.message : 'Unknown error' 
      }, requestId);
      
      res.status(500).json({ message: "Failed to delete URL" });
    }
  });

  // Redirect endpoint - handle short URLs
  app.get("/api/redirect/:shortCode", async (req, res) => {
    const requestId = (req as any).requestId;
    const { shortCode } = req.params;
    
    try {
      logger.info('REDIRECT_REQUEST', { shortCode }, requestId);
      
      const url = await storage.getUrlByShortCode(shortCode);
      
      if (!url) {
        logger.warn('REDIRECT_URL_NOT_FOUND', { shortCode }, requestId);
        res.status(404).json({ message: "Short URL not found or expired" });
        return;
      }
      
      if (!url.isActive) {
        logger.warn('REDIRECT_URL_INACTIVE', { shortCode, id: url.id }, requestId);
        res.status(404).json({ message: "Short URL is no longer active" });
        return;
      }
      
      // Record the click
      await storage.createClick({
        urlId: url.id,
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip,
        referer: req.headers.referer,
      });
      
      logger.info('REDIRECT_SUCCESS', { 
        shortCode, 
        originalUrl: url.originalUrl,
        clicks: url.clicks + 1
      }, requestId);
      
      res.json({ originalUrl: url.originalUrl });
    } catch (error) {
      logger.error('REDIRECT_ERROR', { 
        shortCode,
        error: error instanceof Error ? error.message : 'Unknown error' 
      }, requestId);
      
      res.status(500).json({ message: "Redirect failed" });
    }
  });

  // Get analytics for a URL
  app.get("/api/urls/:id/analytics", async (req, res) => {
    const requestId = (req as any).requestId;
    const { id } = req.params;
    
    try {
      logger.info('ANALYTICS_REQUEST', { id }, requestId);
      
      const url = await storage.getUrl(id);
      if (!url) {
        logger.warn('ANALYTICS_URL_NOT_FOUND', { id }, requestId);
        res.status(404).json({ message: "URL not found" });
        return;
      }
      
      const clicks = await storage.getClicksForUrl(id);
      
      logger.info('ANALYTICS_SUCCESS', { id, clickCount: clicks.length }, requestId);
      
      res.json({
        url,
        clicks,
        analytics: {
          totalClicks: clicks.length,
          clicksByDay: getClicksByDay(clicks),
          topReferrers: getTopReferrers(clicks),
          topUserAgents: getTopUserAgents(clicks),
        }
      });
    } catch (error) {
      logger.error('ANALYTICS_ERROR', { 
        id,
        error: error instanceof Error ? error.message : 'Unknown error' 
      }, requestId);
      
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Get dashboard stats
  app.get("/api/stats", async (req, res) => {
    const requestId = (req as any).requestId;
    
    try {
      logger.info('STATS_REQUEST', {}, requestId);
      
      const [urls, totalClicks, activeUrls] = await Promise.all([
        storage.getAllUrls(),
        storage.getTotalClicks(),
        storage.getActiveUrls(),
      ]);
      
      const totalUrls = urls.length;
      const totalClicksFromUrls = urls.reduce((sum, url) => sum + url.clicks, 0);
      const clickRate = totalUrls > 0 ? (totalClicksFromUrls / totalUrls) : 0;
      
      const stats = {
        totalLinks: totalUrls,
        totalClicks: totalClicksFromUrls,
        activeLinks: activeUrls,
        clickRate: parseFloat((clickRate * 100).toFixed(1)),
      };
      
      logger.info('STATS_SUCCESS', stats, requestId);
      
      res.json(stats);
    } catch (error) {
      logger.error('STATS_ERROR', { 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }, requestId);
      
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Get logs endpoint
  app.get("/api/logs", async (req, res) => {
    const requestId = (req as any).requestId;
    const { level, action, limit } = req.query;
    
    try {
      logger.info('LOGS_REQUEST', { level, action, limit }, requestId);
      
      const logs = logger.getLogs({
        level: level as any,
        action: action as string,
        limit: limit ? parseInt(limit as string) : 100,
      });
      
      logger.info('LOGS_SUCCESS', { count: logs.length }, requestId);
      
      res.json(logs);
    } catch (error) {
      logger.error('LOGS_ERROR', { 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }, requestId);
      
      res.status(500).json({ message: "Failed to fetch logs" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper functions for analytics
function getClicksByDay(clicks: any[]) {
  const clicksByDay: Record<string, number> = {};
  
  clicks.forEach(click => {
    const day = click.clickedAt.toISOString().split('T')[0];
    clicksByDay[day] = (clicksByDay[day] || 0) + 1;
  });
  
  return Object.entries(clicksByDay)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function getTopReferrers(clicks: any[]) {
  const referrers: Record<string, number> = {};
  
  clicks.forEach(click => {
    const referrer = click.referer || 'Direct';
    referrers[referrer] = (referrers[referrer] || 0) + 1;
  });
  
  return Object.entries(referrers)
    .map(([referrer, count]) => ({ referrer, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

function getTopUserAgents(clicks: any[]) {
  const userAgents: Record<string, number> = {};
  
  clicks.forEach(click => {
    const userAgent = click.userAgent || 'Unknown';
    userAgents[userAgent] = (userAgents[userAgent] || 0) + 1;
  });
  
  return Object.entries(userAgents)
    .map(([userAgent, count]) => ({ userAgent, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}
