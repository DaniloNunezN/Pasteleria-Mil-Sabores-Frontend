
import { apiRequest } from "../services/api";

export interface Product {
  codigo: string;
  nombre: string;
  categoria: string;
  precio: number;
  descripcion: string;
  imagen: string;
  stock: number;
  stockCritico?: number;
}

export interface CartItem extends Product {
  cantidad: number;
}

export const productService = {

  getAll: async (): Promise<Product[]> => {
    return apiRequest<Product[]>("/productos");
  },

  getByCodigo: async (codigo: string): Promise<Product> => {
    return apiRequest<Product>(
      `/productos/${encodeURIComponent(codigo)}`
    );
  },

  create: async (newProduct: Product): Promise<Product> => {
    return apiRequest<Product>("/productos", {
      method: "POST",
      body: JSON.stringify(newProduct),
    });
  },

  update: async (
    codigo: string,
    updatedData: Partial<Product>
  ): Promise<Product> => {

    const currentProduct =
      await productService.getByCodigo(codigo);

    return apiRequest<Product>(
      `/productos/${encodeURIComponent(codigo)}`,
      {
        method: "PUT",
        body: JSON.stringify({
          ...currentProduct,
          ...updatedData,
          codigo,
        }),
      }
    );
  },

  delete: async (codigo: string): Promise<boolean> => {
    await apiRequest<void>(
      `/productos/${encodeURIComponent(codigo)}`,
      {
        method: "DELETE",
      }
    );

    return true;
  },
};
