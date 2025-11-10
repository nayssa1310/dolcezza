import React from "react";
import { Button, Card, Table } from "react-bootstrap";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Venta } from "../types";

interface ReporteVentasProps {
  ventas: Venta[];
}

const ReporteVentas: React.FC<ReporteVentasProps> = ({ ventas }) => {
  const generarPDF = () => {
    if (!ventas || ventas.length === 0) {
      alert("No hay ventas registradas para generar el PDF");
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Reporte de Ventas - Dolcezza", 14, 22);

    const tableColumn = ["Producto", "Cantidad", "Precio Unitario", "Subtotal", "Fecha"];
    const tableRows: any[] = ventas.map((v) => {
      const cantidad = Number(v.cantidad || 1);
      const total = Number(v.total || 0);
      const precio_unitario = total / cantidad;

      return [
        v.nombre_producto ?? "-",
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
    <Card className="mx-auto mt-4 p-4 shadow-sm" style={{ maxWidth: "800px", borderRadius: "20px" }}>
      <Card.Title className="text-center mb-4" style={{ color: "#E26D8A", fontWeight: "bold" }}>
        Reporte de Ventas
      </Card.Title>

      {ventas.length > 0 ? (
        <>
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
              {ventas.map((v, i) => {
                const cantidad = Number(v.cantidad || 1);
                const total = Number(v.total || 0);
                const precio_unitario = total / cantidad;

                return (
                  <tr key={i}>
                    <td>{v.nombre_producto ?? "-"}</td>
                    <td>{cantidad}</td>
                    <td>S/{precio_unitario.toFixed(2)}</td>
                    <td>S/{total.toFixed(2)}</td>
                    <td>{v.fecha ?? "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>

          <Button
            onClick={generarPDF}
            className="mt-3 w-100 shadow-sm"
            style={{ backgroundColor: "#E26D8A", border: "none", borderRadius: "20px", fontWeight: "bold" }}
          >
            Descargar PDF
          </Button>
        </>
      ) : (
        <p className="text-center mt-3">No hay ventas registradas</p>
      )}
    </Card>
  );
};

export default ReporteVentas;
