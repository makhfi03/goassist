import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Secteur from '../src/models/Secteur.js';
import Site from '../src/models/Site.js';
import Intervention from '../src/models/Intervention.js';

const runSeed = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        await Intervention.deleteMany();
        await Site.deleteMany();
        await Secteur.deleteMany();
        await User.deleteMany();

        // 1) 2 Clients + 2 Techniciens (mot de passe : password123)
        const [client1, client2, tech1, tech2] = await User.create([
            { nom: 'Client 1', email: 'client1@geoassist.ma', motDePasse: 'password123', role: 'client' },
            { nom: 'Client 2', email: 'client2@geoassist.ma', motDePasse: 'password123', role: 'client' },
            {
                nom: 'Tech 1',
                email: 'tech1@geoassist.ma',
                motDePasse: 'password123',
                role: 'technicien',
                disponibilite: false,
                localisation: { type: 'Point', coordinates: [-7.5898, 33.5731] },
                positionUpdatedAt: new Date(),
            },
            {
                nom: 'Tech 2',
                email: 'tech2@geoassist.ma',
                motDePasse: 'password123',
                role: 'technicien',
                disponibilite: false,
                localisation: { type: 'Point', coordinates: [-7.6114, 33.5892] },
                positionUpdatedAt: new Date(),
            },
        ]);

        // 2) 3 Secteurs (2 actifs + 1 inactif)
        const [sec1, sec2, sec3] = await Secteur.create([
            { code: 'CASA-CENTRE', libelle: 'Casablanca Centre', actif: true },
            { code: 'CASA-NORD', libelle: 'Casablanca Nord', actif: true },
            { code: 'ANCIEN-SUD', libelle: 'Ancien Secteur Sud', actif: false },
        ]);

        // 3) 6 Sites géolocalisés [longitude, latitude]
        const [site1, site2, site3, site4, site5, site6] = await Site.create([
            { nom: 'Site Anfa', adresse: 'Bd Anfa, Casa', client: client1._id, secteur: sec1._id, localisation: { type: 'Point', coordinates: [-7.602, 33.584] } },
            { nom: 'Site Maarif', adresse: 'Rue Jura, Casa', client: client1._id, secteur: sec1._id, localisation: { type: 'Point', coordinates: [-7.628, 33.582] } },
            { nom: 'Site Ain Sebaa', adresse: 'Ain Sebaa, Casa', client: client1._id, secteur: sec2._id, localisation: { type: 'Point', coordinates: [-7.535, 33.608] } },
            { nom: 'Site Sidi Maarouf', adresse: 'Sidi Maarouf, Casa', client: client1._id, secteur: sec3._id, localisation: { type: 'Point', coordinates: [-7.638, 33.532] } },
            { nom: 'Site Habous', adresse: 'Habous, Casa', client: client2._id, secteur: sec1._id, localisation: { type: 'Point', coordinates: [-7.581, 33.568] } },
            { nom: 'Site Rabat', adresse: 'Agdal, Rabat', client: client2._id, secteur: sec2._id, localisation: { type: 'Point', coordinates: [-6.8498, 33.9911] } },
        ]);

        const now = Date.now();
        const min = (m) => new Date(now - m * 60000);

        // 4) 10 Interventions (différents statuts + distances variées)
        await Intervention.create([
            { titre: 'Panne Anfa', description: 'Panne réseau', client: client1._id, site: site1._id, secteur: sec1._id, localisation: site1.localisation, statut: 'a_prendre_en_charge', dateCreation: min(90), historique: [{ statut: 'a_prendre_en_charge', acteur: client1._id, date: min(90) }] },
            { titre: 'Fuite Maarif', description: 'Fuite eau', client: client1._id, site: site2._id, secteur: sec1._id, localisation: site2.localisation, statut: 'a_prendre_en_charge', dateCreation: min(80), historique: [{ statut: 'a_prendre_en_charge', acteur: client1._id, date: min(80) }] },
            { titre: 'Portail Ain Sebaa', description: 'Portail bloqué', client: client1._id, site: site3._id, secteur: sec2._id, localisation: site3.localisation, statut: 'a_prendre_en_charge', dateCreation: min(70), historique: [{ statut: 'a_prendre_en_charge', acteur: client1._id, date: min(70) }] },
            { titre: 'Clim Habous', description: 'Clim en panne', client: client2._id, site: site5._id, secteur: sec1._id, localisation: site5.localisation, statut: 'a_prendre_en_charge', dateCreation: min(60), historique: [{ statut: 'a_prendre_en_charge', acteur: client2._id, date: min(60) }] },
            { titre: 'Serveur Rabat', description: 'Onduleur HS (~83 km)', client: client2._id, site: site6._id, secteur: sec2._id, localisation: site6.localisation, statut: 'a_prendre_en_charge', dateCreation: min(50), historique: [{ statut: 'a_prendre_en_charge', acteur: client2._id, date: min(50) }] },
            { titre: 'Alarme Anfa', description: 'Alarme active', client: client1._id, site: site1._id, secteur: sec1._id, localisation: site1.localisation, statut: 'a_prendre_en_charge', dateCreation: min(40), historique: [{ statut: 'a_prendre_en_charge', acteur: client1._id, date: min(40) }] },
            { titre: 'Tableau électrique', description: 'Disjoncteur HS', client: client2._id, site: site5._id, secteur: sec1._id, technicien: tech2._id, localisation: site5.localisation, statut: 'affectee', dateCreation: min(120), historique: [{ statut: 'a_prendre_en_charge', acteur: client2._id, date: min(120) }, { statut: 'affectee', acteur: tech2._id, date: min(100) }] },
            { titre: 'Serrure Maarif', description: 'Serrure bloquée', client: client1._id, site: site2._id, secteur: sec1._id, technicien: tech1._id, localisation: site2.localisation, statut: 'terminee', dateCreation: min(200), dateCloture: min(170), historique: [{ statut: 'a_prendre_en_charge', acteur: client1._id, date: min(200) }, { statut: 'terminee', acteur: tech1._id, date: min(170) }] },
            { titre: 'Groupe électrogène', description: 'Entretien annuel', client: client1._id, site: site1._id, secteur: sec1._id, technicien: tech1._id, localisation: site1.localisation, statut: 'terminee', dateCreation: min(300), dateCloture: min(210), historique: [{ statut: 'a_prendre_en_charge', acteur: client1._id, date: min(300) }, { statut: 'terminee', acteur: tech1._id, date: min(210) }] },
            { titre: 'Capteur Ain Sebaa', description: 'Capteur remplacé', client: client1._id, site: site3._id, secteur: sec2._id, technicien: tech2._id, localisation: site3.localisation, statut: 'terminee', dateCreation: min(400), dateCloture: min(340), historique: [{ statut: 'a_prendre_en_charge', acteur: client1._id, date: min(400) }, { statut: 'terminee', acteur: tech2._id, date: min(340) }] },
        ]);

        await Intervention.syncIndexes();
        console.log('Seed terminé ! (client1@geoassist.ma / tech1@geoassist.ma / mdp: password123)');
        process.exit(0);
    } catch (error) {
        console.error('Erreur seed :', error);
        process.exit(1);
    }
};

runSeed();