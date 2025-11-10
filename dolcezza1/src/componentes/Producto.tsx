import React from "react";
import { Card, Button } from "react-bootstrap";
import type { ProductoType } from "../types";

interface ProductoProps {
  producto: ProductoType;
  onAgregar: (id: number) => void; // recibe solo el id
}

const Producto: React.FC<ProductoProps> = ({ producto, onAgregar }) => {
  return (
    <Card className="producto-card m-3 shadow-sm" style={{ width: "220px", borderRadius: "15px" }}>
      <Card.Img
        variant="top"
        src={producto.imagen || "/placeholder.jpg"}
        alt={producto.nombre}
        style={{ height: "160px", objectFit: "cover", borderTopLeftRadius: "15px", borderTopRightRadius: "15px" }}
      />
      <Card.Body>
        <Card.Title className="text-center" style={{ fontWeight: "bold" }}>
          {producto.nombre}
        </Card.Title>
        {producto.descripcion && (
          <Card.Text className="text-center text-muted" style={{ fontSize: "0.9rem" }}>
            {producto.descripcion}
          </Card.Text>
        )}
        <Card.Text className="text-center" style={{ color: "#E26D8A", fontWeight: "bold" }}>
          S/{Number(producto.precio).toFixed(2)}
        </Card.Text>

        <div className="d-flex justify-content-center">
          <Button
            variant="light"
            style={{ backgroundColor: "#F8AFA6", border: "none", borderRadius: "20px", color: "#fff", fontWeight: "bold", padding: "6px 18px" }}
            onClick={() => onAgregar(producto.id)}
          >
            Agregar
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
};

export default Producto;

