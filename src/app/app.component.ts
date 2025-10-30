import { Component, effect, inject, OnInit } from '@angular/core';
import Keycloak, { KeycloakProfile } from 'keycloak-js';
import {
  KEYCLOAK_EVENT_SIGNAL,
  KeycloakEventType,
  typeEventArgs,
  ReadyArgs,
  HasRolesDirective,
} from 'keycloak-angular';
import { RouterOutlet, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, HasRolesDirective],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  public profile?: KeycloakProfile;
  authenticated = false;
  keycloakStatus: string | undefined;

  private readonly keycloak = inject(Keycloak);
  private readonly keycloakSignal = inject(KEYCLOAK_EVENT_SIGNAL);
  private readonly http = inject(HttpClient);

  constructor() {
    // 🔥 Écoute les événements Keycloak (login/logout)
    effect(() => {
      const keycloakEvent = this.keycloakSignal();
      this.keycloakStatus = keycloakEvent.type;

      if (keycloakEvent.type === KeycloakEventType.Ready) {
        this.authenticated = typeEventArgs<ReadyArgs>(keycloakEvent.args);

        if (this.authenticated) {
          this.logConnexion();
        }
      }

      if (keycloakEvent.type === KeycloakEventType.AuthLogout) {
        this.authenticated = false;
      }
    });
  }

  // ✅ Fonction pour enregistrer la connexion
  private logConnexion() {
    const token = this.keycloak.token;
    if (!token) {
      console.warn('Aucun token disponible pour enregistrer la connexion.');
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };
    const url = 'http://localhost:8090/auth/api/login-history';

    this.http.post(url, {}, { headers }).subscribe({
      next: () => console.log('Connexion enregistrée'),
      error: (err) => console.error('Erreur lors de l’enregistrement de la connexion', err),
    });
  }

  login() {
    this.keycloak.login();
  }

  logout() {
    this.keycloak.logout();
  }

  ngOnInit(): void {}
}
