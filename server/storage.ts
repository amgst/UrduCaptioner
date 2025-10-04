import { type User, type InsertUser, type VideoJob, type InsertVideoJob } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createVideoJob(job: InsertVideoJob): Promise<VideoJob>;
  getVideoJob(id: string): Promise<VideoJob | undefined>;
  updateVideoJobStatus(id: string, status: string): Promise<void>;
  updateVideoJobCaptions(id: string, captions: any, urduCaptions: any): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private videoJobs: Map<string, VideoJob>;

  constructor() {
    this.users = new Map();
    this.videoJobs = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createVideoJob(insertJob: InsertVideoJob): Promise<VideoJob> {
    const id = randomUUID();
    const job: VideoJob = {
      ...insertJob,
      id,
      title: insertJob.title || null,
      captions: null,
      urduCaptions: null,
      status: "pending",
      createdAt: new Date(),
    };
    this.videoJobs.set(id, job);
    return job;
  }

  async getVideoJob(id: string): Promise<VideoJob | undefined> {
    return this.videoJobs.get(id);
  }

  async updateVideoJobStatus(id: string, status: string): Promise<void> {
    const job = this.videoJobs.get(id);
    if (job) {
      job.status = status;
      this.videoJobs.set(id, job);
    }
  }

  async updateVideoJobCaptions(id: string, captions: any, urduCaptions: any): Promise<void> {
    const job = this.videoJobs.get(id);
    if (job) {
      job.captions = captions;
      job.urduCaptions = urduCaptions;
      this.videoJobs.set(id, job);
    }
  }
}

export const storage = new MemStorage();
