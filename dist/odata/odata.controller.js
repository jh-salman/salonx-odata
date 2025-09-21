"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OdataController = void 0;
const common_1 = require("@nestjs/common");
const odata_service_1 = require("./odata.service");
let OdataController = class OdataController {
    odataService;
    constructor(odataService) {
        this.odataService = odataService;
    }
    async OdataHandler(req) {
        const entity = req.entity;
        const id = req.id;
        const method = req.method;
        switch (method) {
            case 'GET':
                if (id) {
                    return this.odataService.getOne(entity, id, req);
                }
                else {
                    return this.odataService.getAll(entity, req);
                }
            case 'POST':
                if (entity === "$batch" && !id) {
                    return this.odataService.batchCall(req.body, req);
                }
                else {
                    return this.odataService.create(entity, req);
                }
            case 'PUT':
                return this.odataService.update(entity, id, req);
            case 'DELETE':
                return this.odataService.delete(entity, id, req);
            default:
                return 'Method not allowed!';
        }
    }
};
exports.OdataController = OdataController;
__decorate([
    (0, common_1.All)('*'),
    (0, common_1.Header)('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate'),
    (0, common_1.Header)('Pragma', 'no-cache'),
    (0, common_1.Header)('Expires', '0'),
    (0, common_1.Header)('Surrogate-Control', 'no-store'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OdataController.prototype, "OdataHandler", null);
exports.OdataController = OdataController = __decorate([
    (0, common_1.Controller)('odata/v3'),
    __metadata("design:paramtypes", [odata_service_1.OdataService])
], OdataController);
//# sourceMappingURL=odata.controller.js.map