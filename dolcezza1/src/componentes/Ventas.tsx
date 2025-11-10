import React, { useState, type FormEvent } from "react";
import { Form, Button, Card, Table } from "react-bootstrap";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Producto {
  id?: number;
  nombre: string;
  precio: number;
}

export interface Venta {
  producto_id: string;
  cantidad: number;
  total: number;
  fecha: string;
  nombre?: string;
}

interface VentasProps {
  productos: Producto[];
  onNuevaVenta?: (venta: Venta) => void; 
}

const Ventas: React.FC<VentasProps> = ({ productos, onNuevaVenta }) => {
  const [venta, setVenta] = useState<Venta>({
    producto_id: "",
    cantidad: 1,
    total: 0,
    fecha: new Date().toISOString().slice(0, 10),
  });

  const [mensaje, setMensaje] = useState<string>("");
  const [ventasRegistradas, setVentasRegistradas] = useState<Venta[]>([]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const prod = productos.find((p) => p.id === parseInt(venta.producto_id));
    if (!prod) {
      setMensaje("Por favor selecciona un producto");
      return;
    }

    const totalCalculado = prod.precio * venta.cantidad;

    try {
      // Registrar venta en backend
      const response = await fetch("http://localhost:3001/ventas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          producto_id: venta.producto_id,
          cantidad: venta.cantidad,
          total: totalCalculado,
          fecha: venta.fecha,
        }),
      });

      if (!response.ok) throw new Error("Error al registrar venta");

      const nuevaVenta: Venta = {
        ...venta,
        total: totalCalculado,
        nombre: prod.nombre,
      };

      setVentasRegistradas((prev) => [...prev, nuevaVenta]);

      // Notificar a App
      if (onNuevaVenta) onNuevaVenta(nuevaVenta);

      setMensaje(
        `Venta registrada: ${prod.nombre} x${venta.cantidad} — Total: S/${totalCalculado.toFixed(2)}`
      );

      setVenta({
        producto_id: "",
        cantidad: 1,
        total: 0,
        fecha: new Date().toISOString().slice(0, 10),
      });
    } catch {
      setMensaje("Error al registrar venta");
    }
  };

  const generarPDF = () => {
    if (!ventasRegistradas || ventasRegistradas.length === 0) {
      alert("No hay ventas registradas para generar el PDF");
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Reporte de Ventas - Dolcezza", 14, 22);

    const tableColumn = ["Producto", "Cantidad", "Precio Unitario", "Subtotal", "Fecha"];
    const tableRows: any[] = ventasRegistradas.map((v) => {
      const cantidad = Number(v.cantidad || 1);
      const total = Number(v.total || 0);
      const precio_unitario = total / cantidad;
      return [
        v.nombre ?? "-",
        cantidad,
        `S/${precio_unitario.toFixed(2)}`,
        `S/${total.toFixed(2)}`,
        v.fecha ?? "-",
      ];
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 30,
    });

    doc.save(`reporte_ventas_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <Card className="ventas-card mx-auto mt-4 p-4 shadow-sm" style={{ maxWidth: "600px", borderRadius: "20px" }}>
      <Card.Title className="text-center mb-4" style={{ color: "#E26D8A", fontWeight: "bold" }}>
        Registrar Venta
      </Card.Title>

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>Producto</Form.Label>
          <Form.Select
            value={venta.producto_id}
            onChange={(e) => setVenta({ ...venta, producto_id: e.target.value })}
            className="shadow-sm"
          >
            <option value="">Selecciona un producto</option>
            {productos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} (S/{p.precio})
              </option>
            ))}
          </Form.Select>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Cantidad</Form.Label>
          <Form.Control
            type="number"
            min="1"
            value={venta.cantidad}
            onChange={(e) => setVenta({ ...venta, cantidad: parseInt(e.target.value) || 1 })}
            className="shadow-sm"
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Fecha</Form.Label>
          <Form.Control
            type="date"
            value={venta.fecha}
            onChange={(e) => setVenta({ ...venta, fecha: e.target.value })}
            className="shadow-sm"
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Total (S/)</Form.Label>
          <Form.Control
            type="text"
            value={
              venta.producto_id
                ? ((productos.find((p) => p.id === parseInt(venta.producto_id))?.precio || 0) * venta.cantidad).toFixed(2)
                : "0.00"
            }
            readOnly
            className="shadow-sm"
          />
        </Form.Group>

        <Button
          type="submit"
          className="w-100 shadow-sm"
          style={{ backgroundColor: "#E26D8A", border: "none", borderRadius: "20px", fontWeight: "bold" }}
        >
          Registrar Venta
        </Button>
      </Form>

      {mensaje && (
        <p
          className="mt-3 text-center"
          style={{ color: "#555", backgroundColor: "#FCE4EC", padding: "8px", borderRadius: "10px" }}
        >
          {mensaje}
        </p>
      )}

      {ventasRegistradas.length > 0 && (
        <Button
          className="w-100 mt-3 shadow-sm"
          style={{ backgroundColor: "#FF6B81", border: "none", borderRadius: "20px", fontWeight: "bold" }}
          onClick={generarPDF}
        >
          Generar Reporte PDF
        </Button>
      )}

      {ventasRegistradas.length > 0 && (
        <Table striped bordered hover className="mt-4">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Cantidad</th>
              <th>Precio Unitario</th>
              <th>Subtotal</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {ventasRegistradas.map((v, i) => (
              <tr key={i}>
                <td>{v.nombre}</td>
                <td>{v.cantidad}</td>
                <td>S/{(v.total / v.cantidad).toFixed(2)}</td>
                <td>S/{v.total.toFixed(2)}</td>
                <td>{v.fecha}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Card>
  );
};

export default Ventas;

