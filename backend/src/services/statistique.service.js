import Intervention from '../models/Intervention.js';

export const getClientStatsBySecteur = async (clientId, dateDebut, dateFin) => {
    const matchStage = { client: clientId };

    if (dateDebut || dateFin) {
        matchStage.dateCreation = {};
        if (dateDebut) {
            matchStage.dateCreation.$gte = new Date(dateDebut);
        }
        if (dateFin) {
            const fin = new Date(dateFin);
            fin.setHours(23, 59, 59, 999);
            matchStage.dateCreation.$lte = fin;
        }
    }

    return Intervention.aggregate([
        { $match: matchStage },
        {
            $group: {
                _id: '$secteur',
                totalInterventions: { $sum: 1 },
                interventionsTerminees: {
                    $sum: { $cond: [{ $eq: ['$statut', 'terminee'] }, 1, 0] },
                },
                delaiMoyenMinutes: {
                    $avg: {
                        $cond: [
                            { $and: [{ $eq: ['$statut', 'terminee'] }, { $ne: ['$dateCloture', null] }] },
                            { $divide: [{ $subtract: ['$dateCloture', '$dateCreation'] }, 60000] },
                            null,
                        ],
                    },
                },
            },
        },
        {
            $lookup: {
                from: 'secteurs',
                localField: '_id',
                foreignField: '_id',
                as: 'secteurInfo',
            },
        },
        { $unwind: '$secteurInfo' },
        {
            $project: {
                _id: 0,
                secteurId: '$_id',
                code: '$secteurInfo.code',
                libelle: '$secteurInfo.libelle',
                actif: '$secteurInfo.actif',
                totalInterventions: 1,
                interventionsTerminees: 1,
                delaiMoyenMinutes: {
                    $cond: [
                        { $eq: ['$delaiMoyenMinutes', null] },
                        null,
                        { $round: ['$delaiMoyenMinutes', 2] },
                    ],
                },
            },
        },
        { $sort: { libelle: 1 } },
    ]);
}