
import { useState, useEffect } from 'react';
import { Navbar, type CurrentView } from './components/layout/Navbar';
import { HomeView } from './Views/HomeView';
import { ProductCard } from './components/common/ProductCard';
import { ProductDetailView } from './Views/ProductDetailView';
import { AboutView } from './Views/AboutView';
import { BlogsView } from './Views/BlogsView';
import { CartView } from './Views/CartView';
import { CheckoutView, type OrderData } from './Views/CheckoutView';
import { PaymentSuccessView } from './Views/PaymentSuccessView';
import { PaymentErrorView } from './Views/PaymentErrorView';
import { ContactView } from './Views/ContactView';
import { LoginView } from './Views/LoginView';
import { ProfileView } from './Views/ProfileView';
import { AdminView } from './Views/AdminView';
import { VendedorView } from './Views/VendedorView';
import { apiRequest } from './services/api';
import { productService, type Product, type CartItem } from './data/productService';

const CART_STORAGE_KEY = 'PASTELERIA_MIL_SABORES_CART';
const ORDERS_STORAGE_KEY = 'PASTELERIA_MIL_SABORES_ORDERS';

export function App() {

  const [currentView, setCurrentView] = useState<CurrentView>(() => {
    const rol = localStorage.getItem('token')
      ? localStorage.getItem('pasteleria_rol') : null;
    if (rol === 'VENDEDOR') return 'vendedor';
    if (rol === 'ADMINISTRADOR') return 'admin';
    return 'home';
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  // Las órdenes administrativas nunca se guardan en el navegador.
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [clientOrders, setClientOrders] = useState<OrderData[]>([]);

  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [latestOrder, setLatestOrder] = useState<OrderData | null>(null);

  const [userEmail, setUserEmail] = useState<string | null>(() => {
    return localStorage.getItem('token')
      ? localStorage.getItem('pasteleria_user') : null;
  });

  // Cargar productos desde Spring Boot y MySQL
  const reloadProducts = async () => {
    try {
      setLoadingProducts(true);
      setProductError(null);

      const data = await productService.getAll();

      setProducts(data);

    } catch (error) {
      console.error('Error al cargar productos:', error);
      setProductError('No fue posible conectar con el servidor de productos.');
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    void reloadProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.removeItem(ORDERS_STORAGE_KEY);
  }, []);



  const [userRole, setUserRole] = useState<string | null>(() => {
      return localStorage.getItem('token')
          ? localStorage.getItem('pasteleria_rol')
          : null;
  });

  const isAdmin = userRole === 'ADMINISTRADOR';
  const isVendedor = userRole === 'VENDEDOR';


  const cargarOrdenes = async () => {
      const token = localStorage.getItem('token');
      if (!token || localStorage.getItem('pasteleria_rol') !== 'ADMINISTRADOR') return;
      try {
          const boletas = await apiRequest<any[]>('/boletas');
          if (localStorage.getItem('token') !== token) return;

          const ordenes = await Promise.all(
              boletas.map(async (boleta) => {

                  const detalles = await apiRequest<any[]>(
                      `/boletas/${boleta.id}/detalles`
                  );

                  return {
                      orderNumber: String(boleta.id),
                      cliente: boleta.usuario.nombre,
                      correo: boleta.usuario.email,
                      telefono: boleta.usuario.telefono || '',
                      direccion: boleta.usuario.direccion || '',
                      comuna: '',
                      region: '',
                      fecha: new Date(boleta.fecha)
                          .toLocaleDateString('es-CL'),
                      items: detalles.map((detalle) => ({
                          ...detalle.producto,
                          precio: detalle.precioUnitario,
                          cantidad: detalle.cantidad
                      })),
                      subtotal: boleta.subtotal ?? boleta.total,
                      descuento: boleta.descuento ?? 0,
                      total: boleta.total,
                      estado: ({
                          PENDIENTE: 'Pendiente',
                          EN_PREPARACION: 'En Preparación',
                          ENVIADO: 'Enviado',
                          ENTREGADO: 'Entregado'
                      } as Record<string, string>)[boleta.estado] || boleta.estado,
                      metodoPago: 'No registrado'
                  };
              })
          );

          if (localStorage.getItem('token') === token &&
              localStorage.getItem('pasteleria_rol') === 'ADMINISTRADOR') {
              setOrders(ordenes);
          }

      } catch (error) {
          console.error('Error al cargar órdenes:', error);
      }
  };

  useEffect(() => {
      if (isAdmin) {
          void cargarOrdenes();
      }
  }, [isAdmin, currentView]);




  const handleNavigate = (view: CurrentView) => {

      if (isVendedor) {
          setCurrentView('vendedor');
          return;
      }

      if (view === 'vendedor') {
          setCurrentView('home');
          return;
      }

      if (view === 'admin' && !isAdmin) {
          setCurrentView('login');
          return;
      }

      if (view === 'checkout' && !userEmail) {
          setCurrentView('login');
          return;
      }

      setCurrentView(view);
  };


  const categories = [
    'Todas',
    ...Array.from(new Set(products.map((p) => p.categoria)))
  ];

  const filteredProducts =
    selectedCategory === 'Todas'
      ? products
      : products.filter((p) => p.categoria === selectedCategory);

  const handleAddToCart = (product: Product, quantity = 1) => {

    if (product.stock <= 0 || quantity <= 0) {
      return;
    }

    setCart((prev) => {

      const existing = prev.find(
        (item) => item.codigo === product.codigo
      );

      if (existing) {

        const nextQty = Math.min(
          existing.cantidad + quantity,
          product.stock
        );

        return prev.map((item) =>
          item.codigo === product.codigo
            ? { ...item, cantidad: nextQty }
            : item
        );
      }

      return [
        ...prev,
        {
          ...product,
          cantidad: Math.min(quantity, product.stock)
        }
      ];
    });
  };

  const handleUpdateQuantity = (codigo: string, delta: number) => {

    setCart((prev) =>
      prev
        .map((item) => {

          if (item.codigo === codigo) {

            const newQty = item.cantidad + delta;

            return newQty > 0 && newQty <= item.stock
              ? { ...item, cantidad: newQty }
              : item;
          }

          return item;
        })
        .filter((item) => item.cantidad > 0)
    );
  };

  const handleRemoveFromCart = (codigo: string) => {

    setCart((prev) =>
      prev.filter((item) => item.codigo !== codigo)
    );
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleOpenDetail = (product: Product) => {
    setSelectedProduct(product);
    setCurrentView('product-detail');
  };

  const handleProceedToCheckout = (discount: number) => {

    setAppliedDiscount(discount);

    if (!userEmail) {
      setCurrentView('login');
    } else {
      setCurrentView('checkout');
    }
  };

  const handlePaymentSuccess = (order: OrderData) => {

    setLatestOrder(order);
    setClientOrders((prev) => [order, ...prev]);
    setAppliedDiscount(0);
    setCart([]);
    setCurrentView('payment-success');

    void reloadProducts();
  };

  const handlePaymentError = () => {
    setCurrentView('payment-error');
  };


const handleUpdateOrderStatus = async (
    orderNumber: string,
    newStatus: string
) => {

    const estados: Record<string, string> = {
        'Pendiente': 'PENDIENTE',
        'En Preparación': 'EN_PREPARACION',
        'Enviado': 'ENVIADO',
        'Entregado': 'ENTREGADO'
    };

    try {

        await apiRequest(
            `/boletas/${encodeURIComponent(orderNumber)}/estado`,
            {
                method: 'PUT',
                body: JSON.stringify({
                    estado: estados[newStatus] || newStatus
                })
            }
        );

        await cargarOrdenes();

    } catch (error) {

        console.error('Error al actualizar estado:', error);

        alert('No fue posible actualizar el estado de la orden.');
    }
};




  const handleLoginSuccess = (email: string) => {

      const rol = localStorage.getItem('pasteleria_rol');

      setOrders([]);
      setClientOrders([]);
      setLatestOrder(null);
      setAppliedDiscount(0);
      localStorage.removeItem(ORDERS_STORAGE_KEY);
      setUserEmail(email);
      setUserRole(rol);

      if (rol === 'ADMINISTRADOR') {
          setCurrentView('admin');
      } else if (rol === 'VENDEDOR') {
          setCurrentView('vendedor');
      } else {
          setCurrentView('catalog');
      }
  };




  const handleLogout = () => {

      localStorage.removeItem('pasteleria_user');
      localStorage.removeItem('token');
      localStorage.removeItem('pasteleria_rol');
      localStorage.removeItem('pasteleria_user_id');
      localStorage.removeItem('pasteleria_nombre');

      localStorage.removeItem(ORDERS_STORAGE_KEY);
      localStorage.removeItem(CART_STORAGE_KEY);
      setOrders([]);
      setClientOrders([]);
      setLatestOrder(null);
      setAppliedDiscount(0);
      setSelectedProduct(null);
      setUserEmail(null);
      setUserRole(null);
      setCart([]);
      setCurrentView('home');
  };


  const totalCartUnits = cart.reduce(
    (acc, item) => acc + item.cantidad,
    0
  );

  const userOrders = clientOrders.filter(
    (o) => o.correo === userEmail
  );

  const sessionToken = localStorage.getItem('token');

  return (

    <div className="d-flex flex-column min-vh-100">


      <Navbar
          currentView={currentView}
          onNavigate={handleNavigate}
          cartCount={totalCartUnits}
          userEmail={userEmail}
          isAdmin={isAdmin}
          isVendedor={isVendedor}
          onLogout={handleLogout}
      />


      <main className="container flex-grow-1">

        {loadingProducts &&
          (currentView === 'home' ||
            currentView === 'catalog') && (

            <div className="text-center my-4">

              <div
                className="spinner-border text-secondary"
                role="status"
              />

              <p className="mt-2">
                Cargando productos...
              </p>

            </div>
          )}

        {productError &&
          (currentView === 'home' ||
            currentView === 'catalog') && (

            <div className="alert alert-danger my-4">

              {productError}

              <button
                className="btn btn-outline-danger btn-sm ms-3"
                onClick={() => void reloadProducts()}
              >
                Reintentar
              </button>

            </div>
          )}

        {currentView === 'home' && (

          <HomeView
            products={products}
            onSelectProduct={handleOpenDetail}
            onGoToCatalog={() => setCurrentView('catalog')}
          />

        )}

        {currentView === 'catalog' && (

          <div className="my-4">

            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">

              <div>

                <h2
                  className="mb-1"
                  style={{ fontSize: '2rem' }}
                >
                  Catálogo de Productos
                </h2>

                <p
                  className="small mb-0"
                  style={{
                    color: 'var(--color-texto-principal)'
                  }}
                >
                  Selecciona tu categoría preferida
                </p>

              </div>

              <div className="d-flex gap-2 flex-wrap">

                {categories.map((cat) => (

                  <button
                    key={cat}
                    className={`btn btn-sm ${
                      selectedCategory === cat
                        ? 'btn-custom'
                        : 'btn-outline-secondary'
                    }`}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>

                ))}

              </div>

            </div>

            <div className="row g-4">

              {filteredProducts.map((product) => (

                <div
                  key={product.codigo}
                  className="col-12 col-sm-6 col-lg-3"
                >

                  <div
                    onClick={(e) => {

                      const target = e.target as HTMLElement;

                      if (!target.closest('button')) {
                        handleOpenDetail(product);
                      }

                    }}
                    style={{ cursor: 'pointer' }}
                  >

                    <ProductCard
                      product={product}
                      onAddToCart={(prod) =>
                        handleAddToCart(prod, 1)
                      }
                    />

                  </div>

                </div>

              ))}

            </div>

          </div>

        )}

        {currentView === 'product-detail' &&
          selectedProduct && (

            <ProductDetailView
              product={selectedProduct}
              onAddToCart={(prod, qty) => {
                handleAddToCart(prod, qty);
                setCurrentView('cart');
              }}
              onBack={() => setCurrentView('catalog')}
            />

          )}

        {currentView === 'about' && <AboutView />}

        {currentView === 'blogs' && <BlogsView />}

        {currentView === 'cart' && (

          <CartView
            cart={cart}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveFromCart}
            onClearCart={handleClearCart}
            onProceedToCheckout={handleProceedToCheckout}
            onContinueShopping={() =>
              setCurrentView('catalog')
            }
          />

        )}

        {currentView === 'checkout' && (

          <CheckoutView
            cart={cart}
            discountPercent={appliedDiscount}
            onBackToCart={() => setCurrentView('cart')}
            onPaymentSuccess={(order) => {
              if (sessionToken && localStorage.getItem('token') === sessionToken) {
                handlePaymentSuccess(order);
              }
            }}
            onPaymentError={handlePaymentError}
          />

        )}

        {currentView === 'payment-success' && (

          <PaymentSuccessView
            orderData={latestOrder}
            onGoHome={() => setCurrentView('home')}
          />

        )}

        {currentView === 'payment-error' && (

          <PaymentErrorView
            onRetry={() => setCurrentView('checkout')}
            onGoHome={() => setCurrentView('home')}
          />

        )}

        {currentView === 'contact' && <ContactView />}

        {currentView === 'login' && (

          <LoginView
            onLoginSuccess={handleLoginSuccess}
            onGoHome={() => setCurrentView('home')}
          />

        )}

        {currentView === 'profile' && userEmail && (

          <ProfileView
            userEmail={userEmail}
            userOrders={userOrders}
            onGoToStore={() => setCurrentView('catalog')}
            onLogout={handleLogout}
          />

        )}

        {currentView === 'admin' && isAdmin && (

          <AdminView
            products={products}
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onRefresh={reloadProducts}
            onBackToStore={() => setCurrentView('catalog')}
          />

        )}


        {currentView === 'vendedor' && isVendedor && (
            <VendedorView />
        )}


      </main>

      <footer
        className="py-4 mt-5 border-top"
        style={{
          backgroundColor: 'var(--color-chocolate)',
          color: 'white'
        }}
      >

        <div className="container text-center small">

          <p className="mb-1 fw-bold">
            Pastelería Mil Sabores - 50 Años de Tradición Repostera
          </p>

          <p className="mb-0 text-white-50">
            &copy; 2026 Pastelería Mil Sabores.
            Todos los derechos reservados.
          </p>

        </div>

      </footer>

    </div>

  );
}

export default App;
