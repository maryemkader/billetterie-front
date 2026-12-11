import { Categorie } from './categorie';
import { Lieu } from './lieu';
import { Tag } from './tag';

export interface Evenement {
  id?: number;
  titre: string;
  description?: string;
  dateDebut: string;        // LocalDateTime -> "2030-06-15T20:00:00"
  dateFin: string;
  categorie: Categorie | null;   // à l'envoi, seul { id } est nécessaire
  lieu: Lieu | null;
  tags: Tag[];              // ManyToMany (table evenement_tag)
}
