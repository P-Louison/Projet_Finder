import type { Chambre } from "../types";

export default function FicheChambre({ chambre }: { chambre: Chambre }) {
  return (
    <article>
      <h2>{chambre.nom}</h2>
      <p>{chambre.description}</p>
      <p>{chambre.prix} €</p>
    </article>
  );
}
