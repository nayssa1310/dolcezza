// src/componentes/Carrito.tsx
import React, { useState } from "react";
import { Button, Table, Form, Modal, InputGroup } from "react-bootstrap";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { CarritoItem } from "../types";

interface Cliente {
  id?: number;
  nombre: string;
  email: string;
  telefono?: string;
  direccion?: string;
  creado_en?: string;
}

interface Props {
  show: boolean;
  onClose: () => void;
  carrito: CarritoItem[];
  onAgregar: (id: number) => void;
  onQuitar: (id: number) => void;
  onEliminar: (id: number) => void;
  onLimpiarCarrito?: () => void;
}

const API_CLIENTES = "http://localhost:3001/clientes";
const API_CHECKOUT = "http://localhost:3001/checkout";

const Carrito: React.FC<Props> = ({
  show,
  onClose,
  carrito,
  onAgregar,
  onQuitar,
  onEliminar,
  onLimpiarCarrito,
}) => {

  const [showModalCliente, setShowModalCliente] = useState(false);
  const [showModalPago, setShowModalPago] = useState(false);

  const [cliente, setCliente] = useState<Cliente>({ nombre: "", email: "", telefono: "", direccion: "" });
  const [clienteRegistrado, setClienteRegistrado] = useState<Cliente | null>(null);
  const [loadingCliente, setLoadingCliente] = useState(false);

  const [metodoPago, setMetodoPago] = useState<string>("");

  const total = carrito.reduce((acc, it) => acc + Number(it.precio) * it.cantidad, 0);

  const handleComprarClick = () => {
    setShowModalCliente(true);
  };

  // Guardar cliente 
  const handleGuardarCliente = async () => {
    if (!cliente.nombre?.trim() || !cliente.email?.trim()) {
      alert("Por favor ingresa nombre y correo.");
      return;
    }
    setLoadingCliente(true);
    try {
      const res = await fetch(API_CLIENTES, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: cliente.nombre,
          email: cliente.email,
          telefono: cliente.telefono || null,
          direccion: cliente.direccion || null,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.mensaje || `HTTP ${res.status}`);
      }
      const savedCliente: Cliente = await res.json();
      setClienteRegistrado(savedCliente);
      setShowModalCliente(false);
      setShowModalPago(true); 
    } catch (err) {
      console.error("Error guardar cliente:", err);
      alert("No se pudo registrar el cliente. Revisa la consola.");
    } finally {
      setLoadingCliente(false);
    }
  };

  const handlePagar = async () => {
    if (!clienteRegistrado?.id) return alert("Cliente no registrado");
    if (!metodoPago) return alert("Selecciona un método de pago");

    const payload = {
      cliente_id: clienteRegistrado.id,
      metodo_pago: metodoPago,
      total,
      items: carrito.map((it) => ({
        producto_id: it.id,
        nombre: it.nombre,
        cantidad: it.cantidad,
        precio_unitario: Number(it.precio),
      })),
    };

    try {
      const res = await fetch(API_CHECKOUT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.mensaje || `HTTP ${res.status}`);
      }
      const result = await res.json();
      generarBoletaPDF(clienteRegistrado, carrito, metodoPago, total, result);
      alert("Pago registrado. Boleta generada.");
      setShowModalPago(false);
      if (onLimpiarCarrito) onLimpiarCarrito();
      setCliente({ nombre: "", email: "", telefono: "", direccion: "" });
      setClienteRegistrado(null);
      setMetodoPago("");
      onClose();
    } catch (err) {
      console.error("Error en checkout:", err);
      alert("Error al procesar el pago. Revisa la consola.");
    }
  };

  // Generar PDF
  const generarBoletaPDF = (clienteData: Cliente | null, items: CarritoItem[], metodo: string, totalNum: number, backendResult?: any) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(226, 109, 138);
    doc.text("Dolcezza - Boleta de Compra", 14, 20);

    doc.setFontSize(12);
    if (clienteData) {
      doc.setTextColor(40, 40, 40);
      doc.text(`Cliente: ${clienteData.nombre}`, 14, 32);
      doc.text(`Email: ${clienteData.email}`, 14, 38);
      if (clienteData.telefono) doc.text(`Teléfono: ${clienteData.telefono}`, 14, 44);
      if (clienteData.direccion) doc.text(`Dirección: ${clienteData.direccion}`, 14, 50);
    }
    doc.text(`Método de pago: ${metodo}`, 14, 58);
    doc.text(`Fecha: ${new Date().toLocaleString()}`, 14, 64);

    const rows = items.map((it) => [
      it.nombre,
      it.cantidad,
      `S/${Number(it.precio).toFixed(2)}`,
      `S/${(Number(it.precio) * it.cantidad).toFixed(2)}`,
    ]);

    autoTable(doc, {
      startY: 75,
      head: [["Producto", "Cantidad", "Precio unit.", "Subtotal"]],
      body: rows,
      headStyles: { fillColor: [226, 109, 138] },
      styles: { halign: "center" },
    });

    const finalY = (doc as any).lastAutoTable?.finalY || 75 + rows.length * 8;
    doc.setFontSize(14);
    doc.text(`Total: S/${Number(totalNum).toFixed(2)}`, 150, finalY + 12);

    doc.save(`boleta_dolcezza_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  // Render principal
  return (
    <>
      <Modal show={show} onHide={onClose} size="lg" centered>
        <Modal.Header closeButton style={{ backgroundColor: "#fff0f3" }}>
          <Modal.Title style={{ color: "#E26D8A" }}>🛒 Carrito</Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {carrito.length === 0 ? (
            <p className="text-center">Tu carrito está vacío.</p>
          ) : (
            <>
              <div style={{ background: "#fff7f9", padding: 12, borderRadius: 12 }}>
                <Table borderless responsive>
                  <thead>
                    <tr style={{ color: "#b66b84" }}>
                      <th>Producto</th>
                      <th className="text-center">Cantidad</th>
                      <th className="text-center">Precio</th>
                      <th className="text-center">Subtotal</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {carrito.map((it) => (
                      <tr key={it.id} style={{ verticalAlign: "middle" }}>
                        <td style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <div style={{ width: 56, height: 56, borderRadius: 8, overflow: "hidden", background: "#fff" }}>
                            {it.imagen ? (
                              <img src={it.imagen} alt={it.nombre} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            ) : (
                              <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#ccc" }}>No Img</div>
                            )}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600 }}>{it.nombre}</div>
                            {it.descripcion && <div style={{ fontSize: 12, color: "#7a6a6f" }}>{it.descripcion}</div>}
                          </div>
                        </td>

                        <td className="text-center">
                          <InputGroup style={{ width: 120, margin: "0 auto" }}>
                            <Button variant="light" size="sm" onClick={() => onQuitar(it.id)}>-</Button>
                            <div style={{ padding: "6px 10px", background: "#fff", minWidth: 36, textAlign: "center" }}>{it.cantidad}</div>
                            <Button variant="light" size="sm" onClick={() => onAgregar(it.id)}>+</Button>
                          </InputGroup>
                        </td>

                        <td className="text-center">S/{Number(it.precio).toFixed(2)}</td>
                        <td className="text-center">S/{(Number(it.precio) * it.cantidad).toFixed(2)}</td>

                        <td className="text-center">
                          <Button variant="outline-danger" size="sm" onClick={() => onEliminar(it.id)}>🗑</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                  <div style={{ fontWeight: 700 }}>Total: <span style={{ color: "#E26D8A" }}>S/{total.toFixed(2)}</span></div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <Button variant="light" onClick={() => onLimpiarCarrito && onLimpiarCarrito()} style={{ borderRadius: 20, background: "#ffd7e0", color: "#8b3b4e" }}>
                      Vaciar carrito
                    </Button>

                    <Button onClick={handleComprarClick} style={{ background: "#E26D8A", border: "none", borderRadius: 20, color: "#fff", fontWeight: "bold" }}>
                      Comprar
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </Modal.Body>
      </Modal>

      <Modal show={showModalCliente} onHide={() => setShowModalCliente(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Datos del cliente</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-2">
              <Form.Label>Nombre completo</Form.Label>
              <Form.Control value={cliente.nombre} onChange={(e) => setCliente({ ...cliente, nombre: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Correo electrónico</Form.Label>
              <Form.Control type="email" value={cliente.email} onChange={(e) => setCliente({ ...cliente, email: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Teléfono</Form.Label>
              <Form.Control value={cliente.telefono} onChange={(e) => setCliente({ ...cliente, telefono: e.target.value })} />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Dirección</Form.Label>
              <Form.Control value={cliente.direccion} onChange={(e) => setCliente({ ...cliente, direccion: e.target.value })} />
            </Form.Group>
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <Button variant="secondary" onClick={() => setShowModalCliente(false)}>Cancelar</Button>
              <Button style={{ background: "#E26D8A", border: "none" }} onClick={handleGuardarCliente} disabled={loadingCliente}>
                {loadingCliente ? "Guardando..." : "Guardar y continuar"}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      <Modal show={showModalPago} onHide={() => setShowModalPago(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Método de pago</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Check type="radio" id="yape" name="metodo" label="Yape" value="Yape" checked={metodoPago === "Yape"} onChange={(e) => setMetodoPago(e.currentTarget.value)} />
              <Form.Check type="radio" id="plin" name="metodo" label="Plin" value="Plin" checked={metodoPago === "Plin"} onChange={(e) => setMetodoPago(e.currentTarget.value)} />
              <Form.Check type="radio" id="tarjeta" name="metodo" label="Tarjeta de crédito/débito" value="Tarjeta" checked={metodoPago === "Tarjeta"} onChange={(e) => setMetodoPago(e.currentTarget.value)} />
            </Form.Group>

            <div style={{ marginTop: 12 }}>
              <Button variant="secondary" onClick={() => setShowModalPago(false)} className="me-2">Cancelar</Button>
              <Button style={{ background: "#E26D8A", border: "none" }} onClick={handlePagar}>Pagar y generar boleta</Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default Carrito;
