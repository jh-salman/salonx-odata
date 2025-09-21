export declare class OdataService {
    private prisma;
    getAll(entity: string, req?: any, isbatch?: boolean, batchQuery?: any): Promise<{
        '@odata.context': string;
        value: any;
        '@count': any;
    }>;
    getOne(entity: string, id: string, req?: any): Promise<{
        '@odata.context': string;
        value: any;
    }>;
    create(entity: string, req: any, isbatch?: boolean, batchBody?: any): Promise<{
        '@odata.context': string;
        value: any;
    }>;
    update(entity: string, id: string, req: any, isBatch?: boolean, batchBody?: any): Promise<{
        '@odata.context': string;
        value: any;
    }>;
    delete(entity: string, id: string, req: any): Promise<{
        '@odata.context': string;
        value: any;
    }>;
    batchCall(body: any[], req: any): Promise<{
        error: string;
        responses?: undefined;
    } | {
        responses: ({
            id: string;
            method: any;
            status: number;
            headers: {
                'content-type': any;
            };
            body: any;
        } | {
            id: string;
            method: any;
            status: any;
            headers: {
                'content-type': string;
            };
            body: {
                error: any;
            };
        })[];
        error?: undefined;
    }>;
}
