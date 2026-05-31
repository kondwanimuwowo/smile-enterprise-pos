export interface Product {
    id: string;
    name: string;
    barcode: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    costPrice: number;
    minStockLevel: number;
    maxStockLevel: number;
    unitOfMeasure: string;
    isActive?: boolean;
    category?: {
        id?: string;
        name?: string;
    };
    description?: string;
}
