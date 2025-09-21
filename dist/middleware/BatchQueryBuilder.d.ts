export interface PrismaQuery {
    where?: any;
    select?: any;
    include?: any;
    take?: number;
    skip?: number;
    orderBy?: any;
}
export declare class BatchQueryBuilder {
    static parse(url: string): {
        entity: string;
        id?: string;
        prismaQuery: PrismaQuery;
    };
    private static parseSelect;
    private static parseOrderBy;
    private static parseFilter;
    private static parseExpand;
}
