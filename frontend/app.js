
const API_URL = "http://127.0.0.1:8000/api/livres";

const form = document.getElementById("livreForm");
const table = document.getElementById("livresTable");
const message = document.getElementById("message");

const titre = document.getElementById("titre");
const auteur = document.getElementById("auteur");
const prix = document.getElementById("prix");
const quantite = document.getElementById("quantite");

const formTitle = document.getElementById("formTitle");
const cancelBtn = document.getElementById("cancelBtn");

let livreEnModification = null;


// Afficher un message
function afficherMessage(texte, type) {
    message.innerHTML = `
        <div class="alert alert-${type}">
            ${texte}
        </div>
    `;
}


// Communication avec l'API
async function requeteAPI(url, options = {}) {

    const response = await fetch(url, {
        ...options,
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const texte = await response.text();

    let data = null;

    try {
        data = texte ? JSON.parse(texte) : null;
    } catch {
        data = null;
    }

    if (!response.ok) {
        const erreur = new Error("Erreur lors de la requête");
        erreur.status = response.status;
        erreur.data = data;
        throw erreur;
    }

    return data;
}


// Charger et afficher les livres
async function chargerLivres() {

    try {

        const livres = await requeteAPI(API_URL);

        table.innerHTML = "";

        if (!Array.isArray(livres) || livres.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6">Aucun livre disponible</td>
                </tr>
            `;
            return;
        }

        livres.forEach(livre => {

            const ligne = document.createElement("tr");

            ligne.innerHTML = `
                <td>${livre.id}</td>
                <td>${livre.titre}</td>
                <td>${livre.auteur}</td>
                <td>${livre.prix}</td>
                <td>${livre.quantite}</td>

                <td>
                    <button class="btn btn-warning btn-sm"
                        onclick="modifierLivre(${livre.id})">
                        Modifier
                    </button>

                    <button class="btn btn-danger btn-sm"
                        onclick="supprimerLivre(${livre.id})">
                        Supprimer
                    </button>
                </td>
            `;

            table.appendChild(ligne);
        });

    } catch (erreur) {

        afficherMessage(
            "Impossible de charger les livres. Vérifiez le serveur Laravel.",
            "danger"
        );

        console.error(erreur);
    }
}


// Ajouter ou modifier un livre
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const livre = {
        titre: titre.value.trim(),
        auteur: auteur.value.trim(),
        prix: Number(prix.value),
        quantite: Number(quantite.value)
    };

    try {

        if (livreEnModification === null) {

            // Ajouter un livre
            await requeteAPI(API_URL, {
                method: "POST",
                body: JSON.stringify(livre)
            });

            afficherMessage("Livre ajouté avec succès !", "success");

        } else {

            // Modifier un livre
            await requeteAPI(`${API_URL}/${livreEnModification}`, {
                method: "PUT",
                body: JSON.stringify(livre)
            });

            afficherMessage("Livre modifié avec succès !", "success");
        }

        form.reset();
        livreEnModification = null;
        formTitle.textContent = "Ajouter un livre";

        await chargerLivres();

    } catch (erreur) {

        if (erreur.status === 422) {

            const erreurs = erreur.data?.errors;

            if (erreurs) {
                const details = Object.values(erreurs).flat().join(" ");
                afficherMessage(details, "danger");
            } else {
                afficherMessage("Données invalides.", "danger");
            }

        } else {

            afficherMessage("Une erreur est survenue.", "danger");
        }

        console.error(erreur);
    }
});


// Sélectionner un livre pour modification
async function modifierLivre(id) {

    try {

        const livre = await requeteAPI(`${API_URL}/${id}`);

        titre.value = livre.titre;
        auteur.value = livre.auteur;
        prix.value = livre.prix;
        quantite.value = livre.quantite;

        livreEnModification = id;

        formTitle.textContent = "Modifier un livre";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (erreur) {

        afficherMessage("Impossible de récupérer ce livre.", "danger");
        console.error(erreur);
    }
}


// Supprimer un livre
async function supprimerLivre(id) {

    const confirmation = confirm(
        "Voulez-vous vraiment supprimer ce livre ?"
    );

    if (!confirmation) {
        return;
    }

    try {

        await requeteAPI(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        afficherMessage("Livre supprimé avec succès !", "success");

        await chargerLivres();

    } catch (erreur) {

        afficherMessage("Erreur lors de la suppression.", "danger");
        console.error(erreur);
    }
}


// Annuler la modification
cancelBtn.addEventListener("click", function() {

    form.reset();

    livreEnModification = null;

    formTitle.textContent = "Ajouter un livre";
});


// Actualiser le tableau
document.getElementById("refreshBtn")
    .addEventListener("click", chargerLivres);


// Charger les livres au démarrage
chargerLivres();
