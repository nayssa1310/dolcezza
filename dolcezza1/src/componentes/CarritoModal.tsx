import React from "react";
import { Modal, Button, Table } from "react-bootstrap";
import type { ProductoType } from "../types";

interface ItemCarrito extends ProductoType {
  cantidad: number;
}

interface CarritoProps {
  mostrar: boolean;
  onClose: () => void;
  items: ItemCarrito[];
  setItems: React.Dispatch<React.SetStateAction<ItemCarrito[]>>;
}

const CarritoModal: React.FC<CarritoProps> = ({ mostrar, onClose, items, setItems }) => {
  const total = items.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  const incrementar = (id: number) =>
    setItems(items.map(i => i.id === id ? { ...i, cantidad: i.cantidad + 1 } : i));

  const decrementar = (id: number) =>
    setItems(items.map(i => i.id === id && i.cantidad > 1 ? { ...i, cantidad: i.cantidad - 1 } : i));

  const eliminar = (id: number) => setItems(items.filter(i => i.id !== id));

  return (
    <Modal show={mostrar} onHide={onClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Carrito de Compras</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Precio Unidad</th>
              <th>Cantidad</th>
              <th>Subtotal</th>
              <th>Eliminar</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td>{item.nombre}</td>
                <td>S/{item.precio.toFixed(2)}</td>
                <td>
                  <button onClick={() => decrementar(item.id!)}>-</button>
                  <span className="mx-2">{item.cantidad}</span>
                  <button onClick={() => incrementar(item.id!)}>+</button>
                </td>
                <td>S/{(item.precio * item.cantidad).toFixed(2)}</td>
                <td>
                  <Button variant="danger" size="sm" onClick={() => eliminar(item.id!)}>X</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        <h5 className="text-end">Total: S/{total.toFixed(2)}</h5>
      </Modal.Body>
    </Modal>
  );
};

export default CarritoModal;
