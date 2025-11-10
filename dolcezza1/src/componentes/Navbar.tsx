import React from "react";

interface NavbarProps {
  totalItems: number;
  onCarritoClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ totalItems, onCarritoClick }) => {
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light shadow-sm">
      <div className="container">
        <a className="navbar-brand d-flex align-items-center" href="#">
          <img
            src="/DolcezzaLogo.png"
            alt="Logo"
            height="60"
            className="me-2"
          />
          <span className="fw-bold text-danger">Dolcezza</span>
        </a>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <a className="nav-link text-dark fw-bold" href="#">
                Inicio
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link text-dark fw-bold" href="#">
                Productos
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link text-dark fw-bold" href="#">
                Categorías
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link text-dark fw-bold" href="#">
                Contacto
              </a>
            </li>

            {/* Botón del carrito */}
            <li className="nav-item ms-3">
              <button
                className="btn btn-outline-danger position-relative"
                onClick={onCarritoClick}
              >
                🛒
                {totalItems > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {totalItems}
                  </span>
                )}
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
