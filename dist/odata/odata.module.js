"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OdataModule = void 0;
const common_1 = require("@nestjs/common");
const odata_controller_1 = require("./odata.controller");
const odata_service_1 = require("./odata.service");
const QueryBuilder_1 = require("../middleware/QueryBuilder");
let OdataModule = class OdataModule {
    configure(consumer) {
        consumer
            .apply(QueryBuilder_1.QueryBuilder)
            .forRoutes({ path: 'odata/v3/*', method: common_1.RequestMethod.ALL });
    }
};
exports.OdataModule = OdataModule;
exports.OdataModule = OdataModule = __decorate([
    (0, common_1.Module)({
        controllers: [odata_controller_1.OdataController],
        providers: [odata_service_1.OdataService],
    })
], OdataModule);
//# sourceMappingURL=odata.module.js.map