import { OdataService } from './odata.service';
export declare class OdataController {
    private readonly odataService;
    constructor(odataService: OdataService);
    OdataHandler(req: any): Promise<{
        '@odata.context': string;
        value: any;
    } | {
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
    } | "Method not allowed!">;
}
