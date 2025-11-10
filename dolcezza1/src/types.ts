// types.ts
export interface ProductoType {
  id: number;
  nombre: string;
  precio: number;
  descripcion?: string;
  imagen?:string
}

export interface CarritoItem extends ProductoType {
  cantidad: number;
}
export interface Venta {
  id?: number;
  producto_id: string;
  nombre_producto: string;
  cantidad: number;
  total: number;
  precio_unitario: number;
  fecha: string;
}
