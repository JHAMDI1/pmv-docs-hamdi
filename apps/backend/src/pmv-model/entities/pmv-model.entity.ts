import { Column, Entity, ManyToOne, PrimaryColumn, JoinColumn } from "typeorm";
import EntityHelper from "../../utils/entities/entity-helper.js";
import { ManufacturerEntity } from "../../manufacturer/entities/manufacturer.entity.js";
import { PmvCategoryEntity } from "../../pmv-category/entities/pmv-category.entity.js";

@Entity('pmv_model')
export class PmvModelEntity extends EntityHelper {
    @PrimaryColumn()
    id: number

    @ManyToOne(() => ManufacturerEntity, (manufacturer: ManufacturerEntity) => manufacturer.id, { nullable: false, eager: true })
    manufacturer: ManufacturerEntity
    
    @Column({ type: 'int', nullable: false })
    startYear: number

    @Column({ type: 'int', nullable: false })
    endYear: number

    @Column({ nullable: false })
    name: string

    @ManyToOne(() => PmvCategoryEntity, (pmvCategory: PmvCategoryEntity) => pmvCategory.id, { nullable: false, eager: true })
    @JoinColumn({ name: 'pmvCategoryId' })
    pmvCategory: PmvCategoryEntity

    @Column({ type: 'boolean', default: true })
    canBeDisplayed: boolean

    @Column({ type: 'boolean', default: true })
    isPassengerCar: boolean

    @Column({ type: 'boolean', default: false })
    isCommercialVehicle: boolean
}
