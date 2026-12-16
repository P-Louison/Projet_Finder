import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { appelApi, ErreurApi } from "../api";
import type { Reservation } from "../types";

function afficherDate(date: string) {
  const valeur = new Date(date);
  return Number.isNaN(valeur.getTime())
    ? date
    : valeur.toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "numeric",
        year: "numeric",
      });
}

export default function MesReservations() {
  const location = useLocation();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [erreurAnnulation, setErreurAnnulation] = useState("");
  const [connexionRequise, setConnexionRequise] = useState(false);
  const [statutSelectionne, setStatutSelectionne] = useState("confirmee");

  useEffect(() => {
    let ignore = false;

    async function chargerReservations() {
      try {
        const resultat: Reservation[] = await appelApi("/reservations/mine", {
          auth: true,
        });
        if (!Array.isArray(resultat)) {
          throw new Error("La réponse des réservations est invalide.");
        }
        if (!ignore) {
          setReservations(resultat);
        }
      } catch (e) {
        if (!ignore) {
          if (e instanceof ErreurApi && e.status === 401) {
            setConnexionRequise(true);
          } else {
            setErreur(
              e instanceof Error
                ? e.message
                : "Impossible de charger vos réservations.",
            );
          }
        }
      } finally {
        if (!ignore) {
          setChargement(false);
        }
      }
    }

    chargerReservations();
    return () => {
      ignore = true;
    };
  }, []);

  const reservationsFiltrees = reservations.filter(
    (reservation) => reservation.statut === statutSelectionne,
  );

  if (connexionRequise) {
    return <Navigate to="/connexion" replace />;
  }

  return (
    <section className="reservations-page">
      <header className="page-heading">
        <p className="accueil-surtitre">VOTRE ESPACE</p>
        <div className="reservation-heading-row">
          <h1>Mes réservations</h1>
          <div
            className="reservation-filtres"
            role="group"
            aria-label="Filtrer les réservations"
          >
            {[
              { statut: "confirmee", libelle: "Confirmées" },
              { statut: "en_attente", libelle: "En attente" },
              { statut: "annulee", libelle: "Annulées" },
            ].map(({ statut, libelle }) => (
              <button
                key={statut}
                className={`reservation-filtre${
                  statutSelectionne === statut
                    ? " reservation-filtre-actif"
                    : ""
                }`}
                type="button"
                aria-pressed={statutSelectionne === statut}
                onClick={() => setStatutSelectionne(statut)}
              >
                {libelle}
              </button>
            ))}
          </div>
        </div>
        <p>Retrouvez ici les détails de vos séjours.</p>
      </header>

      {location.state?.message && (
        <p className="auth-message auth-message-succes" role="status">
          {location.state.message}
        </p>
      )}

      {erreurAnnulation && (
        <p className="auth-message auth-message-erreur" role="alert">
          {erreurAnnulation}
        </p>
      )}

      {chargement ? (
        <p className="reservations-message" role="status">
          Chargement de vos réservations...
        </p>
      ) : erreur ? (
        <p className="auth-message auth-message-erreur" role="alert">
          {erreur}
        </p>
      ) : reservations.length === 0 ? (
        <div className="reservations-message">
          <p>Vous n’avez pas encore de réservation.</p>
          <Link
            className="bouton-recherche bouton-reservation"
            to="/recherches"
          >
            Trouver une chambre
          </Link>
        </div>
      ) : reservationsFiltrees.length === 0 ? (
        <p className="reservations-message" role="status">
          Aucune réservation avec ce statut.
        </p>
      ) : (
        <div className="reservations-list">
          {reservationsFiltrees.map((reservation: Reservation) => (
            <article className="reservation-card" key={reservation.id}>
              <div className="reservation-card-heading">
                <div>
                  <p className="reservation-label">
                    RÉSERVATION #{reservation.id}
                  </p>
                  <h2>Chambre {reservation.chambre.numero}</h2>
                </div>
                <span className="reservation-statut">{reservation.statut}</span>
              </div>
              <p className="reservation-hotel">
                {reservation.chambre.hotel?.nom ?? "Hôtel"}
                <span>
                  {" "}
                  · Hôtel #
                  {reservation.chambre.hotel?.id ??
                    reservation.chambre.hotel_id}
                </span>
              </p>
              <p className="reservation-categorie">
                {reservation.chambre.categorie}
              </p>
              <div className="reservation-dates">
                <p>
                  <span>Arrivée</span>
                  <strong>{afficherDate(reservation.date_arrivee)}</strong>
                </p>
                <p>
                  <span>Départ</span>
                  <strong>{afficherDate(reservation.date_depart)}</strong>
                </p>
                <p>
                  <span>Voyageurs</span>
                  <strong>{reservation.nb_personnes}</strong>
                </p>
              </div>
              {reservation.statut !== "annulee" && (
                <button
                  className="reservation-modifier"
                  type="button"
                  onClick={async () => {
                    setErreurAnnulation("");
                    try {
                      const reservationAnnulee = await appelApi(
                        `/reservations/${reservation.id}`,
                        { method: "DELETE", auth: true },
                      );
                      setReservations((prev) =>
                        prev.map((item) =>
                          item.id === reservation.id
                            ? { ...item, statut: reservationAnnulee.statut }
                            : item,
                        ),
                      );
                      setStatutSelectionne("annulee");
                    } catch (error) {
                      setErreurAnnulation(
                        error instanceof Error
                          ? error.message
                          : "Impossible d'annuler la réservation.",
                      );
                    }
                  }}
                >
                  Annuler la réservation
                </button>
              )}
              {reservation.chambre.prixNuit && (
                <p className="reservation-prix">
                  {reservation.chambre.prixNuit} € <span>/ nuit</span>
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
