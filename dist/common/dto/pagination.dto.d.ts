export declare class PaginationDto {
    page: number;
    limit: number;
    search?: string;
    sortBy?: string;
    sortOrder: 'ASC' | 'DESC';
}
export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}
export declare function buildPaginatedResponse<T>(data: T[], total: number, page: number, limit: number): PaginatedResponse<T>;
