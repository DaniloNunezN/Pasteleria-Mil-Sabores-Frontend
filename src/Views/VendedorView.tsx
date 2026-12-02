
import React, { useState, useEffect } from 'react';
import { productService, type Product } from '../data/productService';
import { apiRequest } from '../services/api';

interface Boleta {
  id: number;
  fecha: string;
  total: number;
  estado: string;
  usuario: {
    id: number;
    nombre: string;
    email: string;
  };
}

interface DetalleBoleta {
  id: number;
  producto: Product;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export const VendedorView: React.FC = () => {

  const [activeTab, setActiveTab] =
    useState<'productos' | 'ordenes'>('productos');

  const [products, setProducts] = useState<Product[]>([]);
  const [boletas, setBoletas] = useState<Boleta[]>([]);
  const [detalles, setDetalles] = useState<DetalleBoleta[]>([]);

  const [selectedProduct, setSelectedProduct] =
    useState<Product | null>(null);

  const [selectedBoleta, setSelectedBoleta] =
    useState<Boleta | null>(null);

  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingDetalle, setLoadingDetalle] = useState(false);
  const [error, setError] = useState('');

  const formatPrice = (value: number) =>
    value.toLocaleString('es-CL', {
      style: 'currency',
      currency: 'CLP',
    });

  const cargarDatos = async () => {

    setLoading(true);
    setError('');

    try {

      const [productosData, boletasData] = await Promise.all([
        productService.getAll(),
        apiRequest<Boleta[]>('/boletas'),
      ]);

      setProducts(productosData);
      setBoletas(boletasData);

    } catch (error) {

      console.error(error);

      setError(
        'No fue posible consultar la información del servidor.'
      );

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {
    void cargarDatos();
  }, []);

  const verDetalleBoleta = async (boleta: Boleta) => {

    setLoadingDetalle(true);
    setError('');
    setDetalles([]);
    setSelectedBoleta(boleta);

    try {

      const data = await apiRequest<DetalleBoleta[]>(
        `/boletas/${boleta.id}/detalles`
      );

      setDetalles(data);

    } catch (error) {

      console.error(error);
      setSelectedBoleta(null);
      setError('No fue posible consultar el detalle de la boleta.');

    } finally {

      setLoadingDetalle(false);
    }
  };

  const filteredProducts = products.filter((product) =>
    `${product.codigo} ${product.nombre} ${product.categoria}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (

    <div className="admin-layout my-3 shadow-sm rounded-3 overflow-hidden bg-white border">

      <aside className="sidebar">

        <div className="sidebar-logo">

          <h1
            className="h4 m-0"
            style={{
              color: 'var(--color-chocolate)',
              fontFamily: 'Pacifico, cursive',
            }}
          >
            Mil Sabores
          </h1>

          <span className="small text-muted">
            Panel del Vendedor
          </span>

        </div>

        <nav className="admin-nav">

          <p className="nav-titulo">
            CONSULTAS
          </p>

          <button
            type="button"
            className={`nav-item border-0 w-100 text-start ${
              activeTab === 'productos' ? 'activo' : ''
            }`}
            onClick={() => setActiveTab('productos')}
          >
            📦 Productos
          </button>

          <button
            type="button"
            className={`nav-item border-0 w-100 text-start ${
              activeTab === 'ordenes' ? 'activo' : ''
            }`}
            onClick={() => setActiveTab('ordenes')}
          >
            📋 Órdenes y Boletas
          </button>

        </nav>

      </aside>

      <main
        className="admin-main p-4"
        style={{ backgroundColor: 'var(--color-fondo)' }}
      >

        <div className="d-flex justify-content-between align-items-center mb-4">

          <div>

            <h2
              className="h4 fw-bold"
              style={{ color: 'var(--color-chocolate)' }}
            >
              Panel del Vendedor
            </h2>

            <span className="badge bg-secondary">
              Acceso de solo lectura
            </span>

          </div>

          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => void cargarDatos()}
            disabled={loading}
          >
            Actualizar información
          </button>

        </div>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {loading ? (

          <div className="text-center py-5">

            <div
              className="spinner-border text-secondary"
              role="status"
            />

            <p className="mt-2">
              Cargando información...
            </p>

          </div>

        ) : (

          <>

            {activeTab === 'productos' && (

              <div>

                <h3 className="h5 fw-bold mb-3">
                  Consulta de Productos
                </h3>

                <input
                  type="text"
                  className="form-control mb-3"
                  placeholder="Buscar por código, nombre o categoría"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <div className="table-responsive bg-white rounded-3 border">

                  <table className="table table-hover align-middle mb-0 small">

                    <thead className="table-light">

                      <tr>
                        <th>Código</th>
                        <th>Imagen</th>
                        <th>Nombre</th>
                        <th>Categoría</th>
                        <th>Precio</th>
                        <th>Stock</th>
                        <th>Detalle</th>
                      </tr>

                    </thead>

                    <tbody>

                      {filteredProducts.map((product) => (

                        <tr key={product.codigo}>

                          <td className="fw-bold">
                            {product.codigo}
                          </td>

                          <td>

                            <img
                              src={product.imagen}
                              alt={product.nombre}
                              style={{
                                width: '45px',
                                height: '45px',
                                objectFit: 'cover',
                                borderRadius: '4px',
                              }}
                            />

                          </td>

                          <td>{product.nombre}</td>

                          <td>{product.categoria}</td>

                          <td>
                            {formatPrice(product.precio)}
                          </td>

                          <td>

                            <span
                              className={`badge ${
                                product.stock <=
                                (product.stockCritico ?? 3)
                                  ? 'bg-danger'
                                  : 'bg-success'
                              }`}
                            >
                              {product.stock}
                            </span>

                          </td>

                          <td>

                            <button
                              className="btn btn-outline-secondary btn-sm"
                              onClick={() =>
                                setSelectedProduct(product)
                              }
                            >
                              Ver detalle
                            </button>

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                  {filteredProducts.length === 0 && (
                    <p className="text-center text-muted p-4">
                      No se encontraron productos.
                    </p>
                  )}

                </div>

              </div>

            )}

            {activeTab === 'ordenes' && (

              <div>

                <h3 className="h5 fw-bold mb-3">
                  Consulta de Órdenes y Boletas
                </h3>

                <div className="table-responsive bg-white rounded-3 border">

                  <table className="table table-hover align-middle mb-0 small">

                    <thead className="table-light">

                      <tr>
                        <th>N° Boleta</th>
                        <th>Fecha</th>
                        <th>Cliente</th>
                        <th>Total</th>
                        <th>Estado</th>
                        <th>Detalle</th>
                      </tr>

                    </thead>

                    <tbody>

                      {boletas.map((boleta) => (

                        <tr key={boleta.id}>

                          <td className="fw-bold">
                            {boleta.id}
                          </td>

                          <td>
                            {new Date(boleta.fecha)
                              .toLocaleString('es-CL')}
                          </td>

                          <td>
                            {boleta.usuario.nombre}
                          </td>

                          <td>
                            {formatPrice(boleta.total)}
                          </td>

                          <td>

                            <span className="badge bg-warning text-dark">
                              {boleta.estado}
                            </span>

                          </td>

                          <td>

                            <button
                              className="btn btn-outline-dark btn-sm"
                              disabled={loadingDetalle}
                              onClick={() =>
                                void verDetalleBoleta(boleta)
                              }
                            >
                              Ver Boleta
                            </button>

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                  {boletas.length === 0 && (
                    <p className="text-center text-muted p-4">
                      No existen ventas registradas.
                    </p>
                  )}

                </div>

              </div>

            )}

          </>

        )}

        {selectedProduct && (

          <div
            className="modal fade show d-block"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          >

            <div className="modal-dialog modal-dialog-centered">

              <div className="modal-content">

                <div className="modal-header">

                  <h5 className="modal-title">
                    Detalle del Producto
                  </h5>

                  <button
                    className="btn-close"
                    onClick={() => setSelectedProduct(null)}
                  />

                </div>

                <div className="modal-body">

                  <img
                    src={selectedProduct.imagen}
                    alt={selectedProduct.nombre}
                    className="img-fluid rounded mb-3"
                    style={{
                      maxHeight: '230px',
                      width: '100%',
                      objectFit: 'cover',
                    }}
                  />

                  <h4>{selectedProduct.nombre}</h4>

                  <p>{selectedProduct.descripcion}</p>

                  <p>
                    <strong>Código: </strong>
                    {selectedProduct.codigo}
                  </p>

                  <p>
                    <strong>Categoría: </strong>
                    {selectedProduct.categoria}
                  </p>

                  <p>
                    <strong>Precio: </strong>
                    {formatPrice(selectedProduct.precio)}
                  </p>

                  <p>
                    <strong>Stock disponible: </strong>
                    {selectedProduct.stock}
                  </p>

                </div>

                <div className="modal-footer">

                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedProduct(null)}
                  >
                    Cerrar
                  </button>

                </div>

              </div>

            </div>

          </div>

        )}

        {selectedBoleta && (

          <div
            className="modal fade show d-block"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          >

            <div className="modal-dialog modal-dialog-centered">

              <div className="modal-content">

                <div className="modal-header">

                  <h5 className="modal-title">
                    Boleta N° {selectedBoleta.id}
                  </h5>

                  <button
                    className="btn-close"
                    onClick={() => setSelectedBoleta(null)}
                  />

                </div>

                <div className="modal-body">

                  <p>
                    <strong>Cliente: </strong>
                    {selectedBoleta.usuario.nombre}
                  </p>

                  <p>
                    <strong>Correo: </strong>
                    {selectedBoleta.usuario.email}
                  </p>

                  <p>
                    <strong>Estado: </strong>
                    {selectedBoleta.estado}
                  </p>

                  {loadingDetalle ? (

                    <p>Cargando detalles...</p>

                  ) : (

                    <table className="table table-sm table-bordered">

                      <thead className="table-light">

                        <tr>
                          <th>Producto</th>
                          <th>Cantidad</th>
                          <th>Subtotal</th>
                        </tr>

                      </thead>

                      <tbody>

                        {detalles.map((detalle) => (

                          <tr key={detalle.id}>

                            <td>
                              {detalle.producto.nombre}
                            </td>

                            <td>
                              {detalle.cantidad}
                            </td>

                            <td>
                              {formatPrice(detalle.subtotal)}
                            </td>

                          </tr>

                        ))}

                      </tbody>

                    </table>

                  )}

                  <h5 className="text-end fw-bold mt-3">
                    Total: {formatPrice(selectedBoleta.total)}
                  </h5>

                </div>

                <div className="modal-footer">

                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedBoleta(null)}
                  >
                    Cerrar
                  </button>

                </div>

              </div>

            </div>

          </div>

        )}

      </main>

    </div>
  );
};
