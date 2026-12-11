/** Corps d'erreur par défaut renvoyé par Spring Boot (pas de gestionnaire d'erreurs personnalisé). */
export interface ApiError {
  timestamp?: string;
  status: number;
  error?: string;
  message?: string;
  path?: string;
}
