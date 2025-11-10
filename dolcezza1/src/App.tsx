import React, { useState, useEffect } from "react";
import Navbar from "./componentes/Navbar";
import Carrusel from "./componentes/Carrusel";
import Producto from "./componentes/Producto";
import AgregarProducto from "./componentes/AgregarProducto";
import Carrito from "./componentes/Carrito";
import Ventas from "./componentes/Ventas";
import ReporteVentas from "./componentes/ReportesVentas";
import type { ProductoType, CarritoItem, Venta } from "./types";
import './App.css'

const App: React.FC = () => {
  const [productos, setProductos] = useState<ProductoType[]>([]);
  const [carrito, setCarrito] = useState<CarritoItem[]>([]);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);
  const [ventas, setVentas] = useState<Venta[]>([]);

  useEffect(() => {
    fetch("http://localhost:3001/productos")
      .then((res) => res.json())
      .then((data: ProductoType[]) => setProductos(data))
      .catch((err) => console.error("Error al obtener productos:", err));
  }, []);

  useEffect(() => {
    fetch("http://localhost:3001/ventas")
      .then((res) => res.json())
      .then((data: Venta[]) => setVentas(data))
      .catch((err) => console.error("Error al obtener ventas:", err));
  }, []);

  // Agregar producto 
  const handleProductoAgregado = (nuevoProducto: ProductoType) => {
    setProductos((prev) => [...prev, nuevoProducto]);
  };

  // Agregar al carrito
  const agregarAlCarrito = (id: number) => {
    const producto = productos.find((p) => p.id === id);
    if (!producto) return;

    setCarrito((prev) => {
      const existente = prev.find((item) => item.id === id);
      if (existente) {
        return prev.map((item) =>
          item.id === id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });
  };

  // Quitar del carrito
  const quitarDelCarrito = (id: number) => {
    setCarrito((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, cantidad: Math.max(item.cantidad - 1, 1) }
          : item
      )
    );
  };

  // Eliminar del carrito
  const eliminarDelCarrito = (id: number) => {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <>
      <Navbar
        onCarritoClick={() => setMostrarCarrito(true)}
        totalItems={carrito.reduce((acc, i) => acc + i.cantidad, 0)}
      />

      <Carrusel />

      <div className="productos-container d-flex flex-wrap justify-content-center p-4">
        {productos.map((p) => (
          <Producto key={p.id} producto={p} onAgregar={agregarAlCarrito} />
        ))}
      </div>

      <AgregarProducto onProductoAgregado={handleProductoAgregado} />

      <Ventas productos={productos} />

      <ReporteVentas ventas={ventas} />

      <Carrito
        show={mostrarCarrito}
        onClose={() => setMostrarCarrito(false)}
        carrito={carrito}
        onAgregar={agregarAlCarrito}
        onQuitar={quitarDelCarrito}
        onEliminar={eliminarDelCarrito}
      />
    </>
  );
};

export default App;
