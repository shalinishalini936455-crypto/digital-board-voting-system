import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface DashboardStats {
    activeNotices: bigint;
    noticesByCategory: Array<[Category, bigint]>;
    totalNotices: bigint;
}
export interface Notice {
    id: NoticeId;
    title: string;
    createdAt: bigint;
    authorName: string;
    description: string;
    isActive: boolean;
    imageUrl?: string;
    category: Category;
}
export type NoticeId = bigint;
export interface NoticeInput {
    title: string;
    authorName: string;
    description: string;
    imageUrl?: string;
    category: Category;
}
export interface UserProfile {
    name: string;
}
export enum Category {
    exam = "exam",
    event = "event",
    urgent = "urgent",
    general = "general"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createNotice(input: NoticeInput): Promise<NoticeId>;
    deleteNotice(id: NoticeId): Promise<void>;
    getAllNotices(): Promise<Array<Notice>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardStats(): Promise<DashboardStats>;
    getNotice(id: NoticeId): Promise<Notice>;
    getNoticesByCategory(category: Category): Promise<Array<Notice>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchNotices(queryText: string): Promise<Array<Notice>>;
    updateNotice(id: NoticeId, input: NoticeInput): Promise<void>;
}
