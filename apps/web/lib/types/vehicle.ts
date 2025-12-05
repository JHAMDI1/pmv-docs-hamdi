export interface Manufacturer {
    id: number;
    name: string;
    modelsCount?: number;
}

export interface PmvModel {
    id: number;
    name: string;
    manufacturer?: Manufacturer;
}
