export interface SearchResponse {
    took: number;
    timed_out: boolean;
    hits: {
        total: {
            value: number;
            relation: string;
        };
        max_score: number | null;
        hits: Array<{
            _index: string;
            _id: string;
            _score: number;
            _source: {
                id: number;
                supplierId: number;
                code: string;
                names?: {
                    fr?: string;
                    en?: string;
                    de?: string;
                };
                categories?: string[];
                vehicleModelIds?: number[];
            };
        }>;
    };
    aggregations?: any;
}
