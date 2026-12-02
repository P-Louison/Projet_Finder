export type Hotel = {
  id: number;
  nom: string;
  ville: string | null;
  adresse: string | null;
  code_postal: string | null;
  gerant: string | null;
  etoile: number | null;
  description: string | null;
};

export type Chambre = {
  id: number;
  nom: string;
  prix: number;
  description: string;
};

export type ChambreRecherche = Chambre & {
  hotel_id: number;
  numero: number;
  categorie: string;
  capacite: number;
  disponible: boolean;
  prixNuit: number;
  hotel?: Hotel | null;
};

export type ChambreApi = Omit<ChambreRecherche, "nom" | "prix">;

export type Profil = {
  nom: string | null;
  prenom: string | null;
  telephone: string | null;
};

export type Reservation = {
  id: number;
  statut: string;
  date_arrivee: string;
  date_depart: string;
  nb_personnes: number;
  demande_special: string | null;
  chambre: {
    id: number;
    numero: string;
    categorie: string;
    prixNuit: number | null;
    hotel_id: number;
    hotel?: {
      id: number;
      nom: string;
    };
  };
};

export type ErreurApiProps = {
  message: string;
  onRetry: () => void;
};
