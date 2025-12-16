// Variables globales
let currentModel = 'homogeneous';
let charts = {};
let calculationResults = null;

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ Application chargée avec succès !');
    
    // Initialiser tous les graphiques
    initializeCharts();
    
    // Gestion des onglets modèles
    const modelTabs = document.querySelectorAll('.model-tab');
    modelTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const model = this.getAttribute('data-model');
            switchModel(model);
        });
    });
    
    // Gestion des onglets graphiques
    const graphTabs = document.querySelectorAll('.graph-tab');
    graphTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const graphType = this.getAttribute('data-graph');
            switchGraph(graphType);
        });
    });
    
    // Boutons
    document.getElementById('calculate-btn').addEventListener('click', calculate);
    document.getElementById('reset-btn').addEventListener('click', resetForm);
    
    // Calcul initial
    calculate();
});

// Initialiser tous les graphiques
function initializeCharts() {
    const ctxPressure = document.getElementById('pressureChart').getContext('2d');
    const ctxFlow = document.getElementById('flowChart').getContext('2d');
    const ctxDensity = document.getElementById('densityChart').getContext('2d');
    const ctxCO2 = document.getElementById('co2Chart').getContext('2d');
    
    // Configuration commune
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                font: {
                    size: 16
                }
            }
        }
    };
    
    // Graphique de pression
    charts.pressure = new Chart(ctxPressure, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Pression (bar)',
                    data: [],
                    borderColor: 'rgb(52, 152, 219)',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Perte de charge cumulée (bar)',
                    data: [],
                    borderColor: 'rgb(231, 76, 60)',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: false
                }
            ]
        },
        options: {
            ...commonOptions,
            plugins: {
                ...commonOptions.plugins,
                title: {
                    ...commonOptions.plugins.title,
                    text: 'Évolution de la pression le long de la colonne'
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Hauteur (m)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Pression (bar)'
                    },
                    beginAtZero: false
                }
            }
        }
    });
    
    // Graphique des débits
    charts.flow = new Chart(ctxFlow, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Débit gaz (m³/h)',
                    data: [],
                    borderColor: 'rgb(46, 204, 113)',
                    backgroundColor: 'rgba(46, 204, 113, 0.1)',
                    borderWidth: 3,
                    fill: true
                },
                {
                    label: 'Débit liquide (m³/h)',
                    data: [],
                    borderColor: 'rgb(52, 152, 219)',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    borderWidth: 2,
                    fill: false
                }
            ]
        },
        options: {
            ...commonOptions,
            plugins: {
                ...commonOptions.plugins,
                title: {
                    ...commonOptions.plugins.title,
                    text: 'Évolution des débits le long de la colonne'
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Hauteur (m)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Débit (m³/h)'
                    },
                    beginAtZero: false
                }
            }
        }
    });
    
    // Graphique des densités
    charts.density = new Chart(ctxDensity, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Densité gaz (kg/m³)',
                    data: [],
                    borderColor: 'rgb(155, 89, 182)',
                    backgroundColor: 'rgba(155, 89, 182, 0.1)',
                    borderWidth: 3,
                    fill: true
                },
                {
                    label: 'Densité mélange (kg/m³)',
                    data: [],
                    borderColor: 'rgb(241, 196, 15)',
                    backgroundColor: 'rgba(241, 196, 15, 0.1)',
                    borderWidth: 2,
                    fill: false
                }
            ]
        },
        options: {
            ...commonOptions,
            plugins: {
                ...commonOptions.plugins,
                title: {
                    ...commonOptions.plugins.title,
                    text: 'Évolution des densités le long de la colonne'
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Hauteur (m)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Densité (kg/m³)'
                    },
                    beginAtZero: false
                }
            }
        }
    });
    
    // Graphique CO₂
    charts.co2 = new Chart(ctxCO2, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Concentration CO₂ (mol/L)',
                    data: [],
                    borderColor: 'rgb(230, 126, 34)',
                    backgroundColor: 'rgba(230, 126, 34, 0.1)',
                    borderWidth: 3,
                    fill: true
                }
            ]
        },
        options: {
            ...commonOptions,
            plugins: {
                ...commonOptions.plugins,
                title: {
                    ...commonOptions.plugins.title,
                    text: 'Concentration de CO₂ le long de la colonne'
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Hauteur (m)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Concentration (mol/L)'
                    },
                    beginAtZero: true
                }
            }
        }
    });
}

// Changer de modèle
function switchModel(model) {
    currentModel = model;
    
    // Mettre à jour les onglets
    document.querySelectorAll('.model-tab').forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-model') === model);
    });
    
    // Afficher/masquer les descriptions
    document.getElementById('homogeneous-description').classList.toggle('hidden', model !== 'homogeneous');
    document.getElementById('lm-description').classList.toggle('hidden', model === 'homogeneous');
    
    // Afficher/masquer les champs spécifiques LM
    document.getElementById('lm-specific-inputs').classList.toggle('hidden', model !== 'lm');
    
    console.log(`📊 Modèle changé : ${model}`);
    
    // Recalculer si des résultats existent déjà
    if (calculationResults) {
        calculate();
    }
}

// Changer de graphique
function switchGraph(graphType) {
    // Mettre à jour les onglets
    document.querySelectorAll('.graph-tab').forEach(tab => {
        if (tab.getAttribute('data-graph') === graphType) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });
    
    // Afficher/masquer les graphiques
    const allGraphs = ['pressureChart', 'flowChart', 'densityChart', 'co2Chart'];
    allGraphs.forEach(id => {
        const element = document.getElementById(id);
        if (id === `${graphType}Chart`) {
            element.classList.remove('hidden');
        } else {
            element.classList.add('hidden');
        }
    });
}

// Réinitialiser
function resetForm() {
    document.getElementById('diameter').value = 150;
    document.getElementById('length').value = 10;
    document.getElementById('rhoL').value = 1000;
    document.getElementById('muL').value = 0.001;
    document.getElementById('QL').value = 200;
    document.getElementById('QG').value = 50;
    document.getElementById('pressure').value = 5;
    document.getElementById('temperature').value = 20;
    
    // Réinitialiser les graphiques
    Object.values(charts).forEach(chart => {
        chart.data.labels = [];
        chart.data.datasets.forEach(dataset => {
            dataset.data = [];
        });
        chart.update();
    });
    
    // Vider le tableau
    document.getElementById('results-table-body').innerHTML = '';
    
    // Message par défaut
    document.getElementById('results-summary').innerHTML = 
        '<div class="summary-item"><div class="summary-label">Pression sortie</div><div class="summary-value">-</div><div class="summary-unit">bar</div></div>' +
        '<div class="summary-item"><div class="summary-label">Perte charge</div><div class="summary-value">-</div><div class="summary-unit">bar</div></div>' +
        '<div class="summary-item"><div class="summary-label">CO₂ sortie</div><div class="summary-value">-</div><div class="summary-unit">mol/L</div></div>' +
        '<div class="summary-item"><div class="summary-label">Nbr tronçons</div><div class="summary-value">10</div><div class="summary-unit">tronçons</div></div>';
    
    calculationResults = null;
    
    console.log('🔄 Formulaire réinitialisé');
}

// Calcul principal
function calculate() {
    console.log('🧮 Début du calcul...');
    
    const inputs = getInputValues();
    console.log('📝 Valeurs d\'entrée :', inputs);
    
    if (currentModel === 'homogeneous') {
        calculationResults = calculateHomogeneous(inputs);
    } else {
        calculationResults = calculateLM(inputs);
    }
    
    updateResults(calculationResults);
    updateCharts(calculationResults);
    updateTable(calculationResults);
}

// Récupérer les valeurs
function getInputValues() {
    return {
        D: parseFloat(document.getElementById('diameter').value) / 1000, // mm -> m
        L: parseFloat(document.getElementById('length').value),
        rhoL: parseFloat(document.getElementById('rhoL').value),
        muL: parseFloat(document.getElementById('muL').value),
        QL: parseFloat(document.getElementById('QL').value),
        QG: parseFloat(document.getElementById('QG').value),
        Pentree: parseFloat(document.getElementById('pressure').value),
        T: parseFloat(document.getElementById('temperature').value),
        MCO2: 44,
        Henry: 0.0345,
        g: 9.81,
        Patm: 0.861,
        rhog_ref: 1.293,
        muG: 1.48e-5,
        C: 20
    };
}

// Calcul modèle homogène EXACT (selon votre Excel)
function calculateHomogeneous(inputs) {
    const results = {
        segments: [],
        summary: {}
    };
    
    // Constantes exactes de votre Excel
    const A = Math.PI * Math.pow(inputs.D / 2, 2); // m²
    const T_K = inputs.T + 273.15; // K
    const QL_m3s = inputs.QL / 3600; // m³/s
    const QG_m3s = inputs.QG / 3600; // m³/s
    
    const segmentLength = inputs.L / 10;
    let currentPressure = inputs.Pentree;
    let currentQG = inputs.QG; // m³/h
    let cumulativePressureDrop = 0;
    
    // Paramètres fixes
    const rhog_ref = 1.293; // kg/m³
    const g = 9.81; // m/s²
    const Patm = 0.861; // bar
    const MCO2 = 44; // g/mol
    const Henry = 0.0345; // mol/L/bar
    
    for (let i = 0; i < 10; i++) {
        const zStart = i * segmentLength;
        const zEnd = (i + 1) * segmentLength;
        const zMid = (zStart + zEnd) / 2;
        
        // === CALCULS EXACTS SELON VOTRE EXCEL ===
        
        // 1. Densité du gaz à l'entrée (colonne E)
        const rhog_entree = rhog_ref * (currentPressure / 1) * (273.15 / T_K);
        
        // 2. Masse totale M (kg/s) (colonne F)
        const M_total = (rhog_entree * currentQG + inputs.rhoL * inputs.QL) / 3600;
        
        // 3. Titre massique x (colonne G)
        const x = (rhog_entree * currentQG / 3600) / M_total;
        
        // 4. Taux de vide Rg (colonne H)
        const Rg = currentQG / (inputs.QL + currentQG);
        
        // 5. Densité du mélange (colonne I)
        const rho_melange = Rg * rhog_entree + (1 - Rg) * inputs.rhoL;
        
        // 6. Flux massique G (kg/m²/s) (colonne J)
        const G = M_total / A;
        
        // 7. Vitesse du mélange (colonne K)
        const v_melange = G / rho_melange;
        
        // 8. Nombre de Reynolds Re (colonne L)
        const Re = (G * inputs.D) / inputs.muL;
        
        // 9. Coefficients de friction (colonnes M, N, O, P)
        const Cf_Blasius = 0.079 * Math.pow(Re, -0.25);
        const Cf_Dukler = 0.0014 + 0.125 * Math.pow(Re, -0.32);
        const Cf_LM = 0.046 * Math.pow(Re, -0.2);
        const Cf = Cf_LM; // Vous utilisez Cf_LM dans votre Excel
        
        // 10. Perte de charge par gravité (colonne Q)
        const DPG = rho_melange * g * segmentLength / 100000;
        
        // 11. Perte de charge par friction (colonne R)
        const DPF = (2 * Cf * rho_melange * Math.pow(v_melange, 2) * segmentLength) / 
                    (inputs.D * 100000);
        
        // 12. Perte de charge totale (colonne S)
        const DP = DPG + DPF;
        
        // 13. Pression temporaire (colonne T)
        const P_temp = currentPressure - DP;
        
        // 14. Nouveau taux de vide (colonne U)
        const Rg2 = (currentQG * currentPressure / P_temp) / 
                    (inputs.QL + currentQG * currentPressure / P_temp);
        
        // 15. Nouvelle densité gaz (colonne V)
        const rhog2 = rhog_ref * (P_temp / 1) * (273.15 / T_K);
        
        // 16. Nouvelle densité mélange (colonne W)
        const rho2 = Rg2 * rhog2 + (1 - Rg2) * inputs.rhoL;
        
        // 17. Vitesse de glissement (colonne X)
        const DW = (G / rho2) - (G / rho_melange);
        
        // 18. Perte de charge par accélération (colonne Y)
        const DPa = (G * DW) / 100000;
        
        // 19. Perte de charge totale avec accélération (colonne Z)
        const DPtot = DPF + DPa;
        
        // 20. Pression finale de sortie (colonne AA)
        const P_finale = currentPressure - DPtot;
        
        // 21. Concentration CO2 (colonne AB)
        const C_CO2 = P_finale * Henry;
        
        // === STOCKER LES RÉSULTATS ===
        results.segments.push({
            segment: i + 1,
            z: zMid,
            P_entree: currentPressure,
            QG: currentQG,
            rhog_entree: rhog_entree,
            M_total: M_total,
            x: x,
            Rg: Rg,
            rho_melange: rho_melange,
            G: G,
            v_melange: v_melange,
            Re: Re,
            Cf: Cf,
            DPG: DPG,
            DPF: DPF,
            DP: DP,
            P_temp: P_temp,
            Rg2: Rg2,
            rhog2: rhog2,
            rho2: rho2,
            DW: DW,
            DPa: DPa,
            DPtot: DPtot,
            P_sortie: P_finale,
            C_CO2: C_CO2,
            segmentName: `Tronçon ${i+1}`
        });
        
        // Mettre à jour pour le tronçon suivant
        currentPressure = P_finale;
        cumulativePressureDrop += DPtot;
        
        // Ajuster QG pour le tronçon suivant (comme dans votre Excel)
        // Votre Excel utilise : =$D$18*($C$18/C20) pour QG
        // Ce qui signifie : QG(nouveau) = QG(initial) * (Pression initiale / Pression actuelle)
        currentQG = inputs.QG * (inputs.Pentree / currentPressure);
    }
    
    // Résumé
    results.summary = {
        outputPressure: currentPressure,
        totalPressureDrop: cumulativePressureDrop,
        co2Concentration: results.segments[results.segments.length - 1].C_CO2,
        segmentCount: 10,
        lastSegment: results.segments[results.segments.length - 1]
    };
    
    console.log('✅ Calcul homogène EXACT terminé');
    console.log('Dernier tronçon :', results.segments[results.segments.length - 1]);
    
    return results;
}

// Calcul modèle Lockhart-Martinelli EXACT
function calculateLM(inputs) {
    const results = {
        segments: [],
        summary: {}
    };
    
    // Constantes
    const A = Math.PI * Math.pow(inputs.D / 2, 2); // m²
    const T_K = inputs.T + 273.15; // K
    const QL_m3s = inputs.QL / 3600; // m³/s
    const QG_m3s = inputs.QG / 3600; // m³/s
    
    const segmentLength = inputs.L / 10;
    let currentPressure = inputs.Pentree;
    let currentQG = inputs.QG; // m³/h
    let cumulativePressureDrop = 0;
    
    // Paramètres LM spécifiques
    const muG = 1.48e-5; // Pa·s (viscosité du gaz)
    const C = 20; // Constante C dans votre Excel
    const rhog_ref = 1.293;
    const g = 9.81;
    const Henry = 0.0345;
    
    for (let i = 0; i < 10; i++) {
        const zStart = i * segmentLength;
        const zEnd = (i + 1) * segmentLength;
        const zMid = (zStart + zEnd) / 2;
        
        // === CALCULS LM EXACTS ===
        
        // 1. Densité gaz (colonne E)
        const rhog_entree = rhog_ref * (currentPressure / 1) * (273.15 / T_K);
        
        // 2. Viscosité gaz (colonne F)
        const mug = 0.000015 * rhog_entree;
        
        // 3. Masse totale (colonne G)
        const M_total = (inputs.rhoL * inputs.QL + rhog_entree * currentQG) / 3600;
        
        // 4. Titre massique x (colonne H)
        const x = (rhog_entree * currentQG / 3600) / M_total;
        
        // 5. Flux massique G (colonne I)
        const G = M_total / A;
        
        // 6. Paramètre Xtt (colonne J)
        const Xtt = Math.pow(inputs.muL / mug, 0.1) * 
                   Math.pow((1 - x) / x, 0.9) * 
                   Math.sqrt(rhog_entree / inputs.rhoL);
        
        // 7. Taux de vide Rg (colonne K)
        const Rg = 1 - (Xtt / Math.sqrt(Math.pow(Xtt, 2) + C * Xtt + 1));
        
        // 8. Densité mélange (colonne L)
        const rho_melange = Rg * rhog_entree + (1 - Rg) * inputs.rhoL;
        
        // 9. φL² (colonne M)
        const phi2 = 1 + C / Xtt + 1 / Math.pow(Xtt, 2);
        
        // 10. Vitesse liquide seul (colonne N)
        const wLo = G / inputs.rhoL;
        
        // 11. Reynolds liquide seul (colonne O)
        const ReL = (inputs.rhoL * wLo * inputs.D) / inputs.muL;
        
        // 12. Cf liquide seul (colonne P)
        const CfL = 0.046 * Math.pow(ReL, -0.2);
        
        // 13. ΔP liquide seul (colonne Q)
        const DPLo = (2 * inputs.rhoL * Math.pow(wLo, 2) * CfL * segmentLength) / 
                     (inputs.D * 100000);
        
        // 14. ΔP par gravité (colonne R)
        const DPG = rho_melange * g * segmentLength / 100000;
        
        // 15. ΔP par friction (colonne S)
        const DPF = phi2 * DPLo;
        
        // 16. ΔP total (colonne T)
        const DP = DPG + DPF;
        
        // 17. Pression temporaire (colonne U)
        const P_temp = currentPressure - DP;
        
        // 18. Nouvelle densité gaz (colonne V)
        const rhog2 = rhog_ref * (P_temp / 1) * (273.15 / T_K);
        
        // 19. Nouvelle viscosité gaz (colonne W)
        const mug2 = 0.000015 * rhog2;
        
        // 20. Nouveau Xtt (colonne X)
        const Xtt2 = Math.pow(inputs.muL / mug2, 0.1) * 
                    Math.pow((1 - x) / x, 0.9) * 
                    Math.sqrt(rhog2 / inputs.rhoL);
        
        // 21. Déterminer le régime (colonne Y)
        let regime;
        if (Xtt2 < 0.3) {
            regime = "Bulle";
        } else if (Xtt2 < 1) {
            regime = "Bouchon";
        } else if (Xtt2 < 10) {
            regime = "Stratifié";
        } else {
            regime = "Annulaire";
        }
        
        // 22. Nouveau Rg (colonne Z)
        const Rg2 = 1 - (Xtt2 / Math.sqrt(Math.pow(Xtt2, 2) + C * Xtt2 + 1));
        
        // 23. Nouvelle densité (colonne AA)
        const rho2 = Rg2 * rhog2 + (1 - Rg2) * inputs.rhoL;
        
        // 24. Vitesse de glissement (colonne AB)
        const DW = G / rho2 - G / rho_melange;
        
        // 25. ΔP par accélération (colonne AC)
        const DPa = (G * DW) / 100000;
        
        // 26. ΔP total avec accélération (colonne AD)
        const DPtot = DPF + DPa;
        
        // 27. Pression finale (colonne AE)
        const P_finale = currentPressure - DPtot;
        
        // 28. Concentration CO2 (colonne AF)
        const C_CO2 = P_finale * Henry;
        
        // === STOCKER LES RÉSULTATS ===
        results.segments.push({
            segment: i + 1,
            z: zMid,
            P_entree: currentPressure,
            QG: currentQG,
            rhog_entree: rhog_entree,
            mug: mug,
            M_total: M_total,
            x: x,
            G: G,
            Xtt: Xtt,
            Rg: Rg,
            rho_melange: rho_melange,
            phi2: phi2,
            wLo: wLo,
            ReL: ReL,
            CfL: CfL,
            DPLo: DPLo,
            DPG: DPG,
            DPF: DPF,
            DP: DP,
            P_temp: P_temp,
            rhog2: rhog2,
            mug2: mug2,
            Xtt2: Xtt2,
            regime: regime,
            Rg2: Rg2,
            rho2: rho2,
            DW: DW,
            DPa: DPa,
            DPtot: DPtot,
            P_sortie: P_finale,
            C_CO2: C_CO2,
            segmentName: `Tronçon ${i+1}`
        });
        
        // Mettre à jour pour le tronçon suivant
        currentPressure = P_finale;
        cumulativePressureDrop += DPtot;
        
        // Ajuster QG (même logique que l'Excel)
        currentQG = inputs.QG * (inputs.Pentree / currentPressure);
    }
    
    // Résumé
    results.summary = {
        outputPressure: currentPressure,
        totalPressureDrop: cumulativePressureDrop,
        co2Concentration: results.segments[results.segments.length - 1].C_CO2,
        segmentCount: 10,
        lastSegment: results.segments[results.segments.length - 1]
    };
    
    console.log('✅ Calcul Lockhart-Martinelli EXACT terminé');
    console.log('Dernier tronçon LM :', results.segments[results.segments.length - 1]);
    
    return results;
}

// Mettre à jour les résultats
function updateResults(results) {
    const summary = results.summary;
    
    const summaryHTML = `
        <div class="summary-item">
            <div class="summary-label">Pression sortie</div>
            <div class="summary-value">${summary.outputPressure.toFixed(2)}</div>
            <div class="summary-unit">bar</div>
        </div>
        <div class="summary-item">
            <div class="summary-label">Perte charge totale</div>
            <div class="summary-value">${summary.totalPressureDrop.toFixed(2)}</div>
            <div class="summary-unit">bar</div>
        </div>
        <div class="summary-item">
            <div class="summary-label">CO₂ en sortie</div>
            <div class="summary-value">${summary.co2Concentration.toFixed(4)}</div>
            <div class="summary-unit">mol/L</div>
        </div>
        <div class="summary-item">
            <div class="summary-label">Tronçons calculés</div>
            <div class="summary-value">${summary.segmentCount}</div>
            <div class="summary-unit">unités</div>
        </div>
    `;
    
    document.getElementById('results-summary').innerHTML = summaryHTML;
}

// Mettre à jour les graphiques
function updateCharts(results) {
    const segments = results.segments;
    
    // Données pour les graphiques
    const zValues = segments.map(s => s.z * 2); // Position réelle
    const pressures = segments.map(s => s.P_entree);
    const cumulativeDP = segments.map((s, i) => {
        return segments.slice(0, i + 1).reduce((sum, seg) => sum + seg.DPtot, 0);
    });
    
    const QGValues = segments.map(s => s.QG);
    const QLConstant = segments.map(() => parseFloat(document.getElementById('QL').value));
    const rhogValues = segments.map(s => s.rhog_entree);
    const rhoMelangeValues = segments.map(s => s.rho_melange || s.rho2);
    const co2Values = segments.map(s => s.C_CO2);
    
    // Mettre à jour le graphique de pression
    charts.pressure.data.labels = zValues;
    charts.pressure.data.datasets[0].data = pressures;
    charts.pressure.data.datasets[1].data = cumulativeDP;
    charts.pressure.update();
    
    // Graphique des débits
    charts.flow.data.labels = zValues;
    charts.flow.data.datasets[0].data = QGValues;
    charts.flow.data.datasets[1].data = QLConstant;
    charts.flow.update();
    
    // Graphique des densités
    charts.density.data.labels = zValues;
    charts.density.data.datasets[0].data = rhogValues;
    charts.density.data.datasets[1].data = rhoMelangeValues;
    charts.density.update();
    
    // Graphique CO2
    charts.co2.data.labels = zValues;
    charts.co2.data.datasets[0].data = co2Values;
    charts.co2.update();
    
    console.log('📈 Graphiques mis à jour avec données réelles');
}

// Mettre à jour le tableau
function updateTable(results) {
    const tableBody = document.getElementById('results-table-body');
    let tableHTML = '';
    
    if (currentModel === 'homogeneous') {
        // Tableau pour modèle homogène
        results.segments.forEach((segment, index) => {
            tableHTML += `
                <tr>
                    <td>${segment.segment}</td>
                    <td>${(segment.z * 2).toFixed(1)}</td>
                    <td>${segment.P_entree.toFixed(2)}</td>
                    <td>${segment.QG.toFixed(4)}</td>
                    <td>${segment.rhog_entree.toFixed(2)}</td>
                    <td>${segment.M_total.toFixed(2)}</td>
                    <td>${segment.x.toFixed(5)}</td>
                    <td>${segment.Rg.toFixed(2)}</td>
                    <td>${segment.rho_melange.toFixed(2)}</td>
                    <td>${segment.G.toFixed(2)}</td>
                    <td>${segment.v_melange.toFixed(4)}</td>
                    <td>${segment.Re.toFixed(0)}</td>
                    <td>${segment.Cf.toFixed(7)}</td>
                    <td>${segment.DPG.toFixed(4)}</td>
                    <td>${segment.DPF.toFixed(6)}</td>
                    <td>${segment.DP.toFixed(4)}</td>
                    <td>${segment.P_sortie.toFixed(2)}</td>
                    <td>${segment.C_CO2.toFixed(4)}</td>
                </tr>
            `;
        });
        
        // Mettre à jour l'en-tête du tableau
        document.querySelector('#results-table thead').innerHTML = `
            <tr>
                <th>Tronçon</th>
                <th>z (m)</th>
                <th>P entrée (bar)</th>
                <th>QG (m³/h)</th>
                <th>ρg (kg/m³)</th>
                <th>M (kg/s)</th>
                <th>x</th>
                <th>Rg</th>
                <th>ρ mélange (kg/m³)</th>
                <th>G (kg/m²/s)</th>
                <th>v mélange (m/s)</th>
                <th>Re</th>
                <th>Cf</th>
                <th>ΔPG (bar)</th>
                <th>ΔPF (bar)</th>
                <th>ΔP total (bar)</th>
                <th>P sortie (bar)</th>
                <th>C CO₂ (mol/L)</th>
            </tr>
        `;
    } else {
        // Tableau pour modèle LM
        results.segments.forEach((segment, index) => {
            tableHTML += `
                <tr>
                    <td>${segment.segment}</td>
                    <td>${(segment.z * 2).toFixed(1)}</td>
                    <td>${segment.P_entree.toFixed(4)}</td>
                    <td>${segment.QG.toFixed(4)}</td>
                    <td>${segment.rhog_entree.toFixed(4)}</td>
                    <td>${segment.M_total.toFixed(3)}</td>
                    <td>${segment.x.toFixed(6)}</td>
                    <td>${segment.G.toFixed(2)}</td>
                    <td>${segment.Xtt.toFixed(2)}</td>
                    <td>${segment.Rg.toFixed(6)}</td>
                    <td>${segment.rho_melange.toFixed(2)}</td>
                    <td>${segment.regime}</td>
                    <td>${segment.DPtot.toFixed(6)}</td>
                    <td>${segment.P_sortie.toFixed(4)}</td>
                    <td>${segment.C_CO2.toFixed(4)}</td>
                </tr>
            `;
        });
        
        // Mettre à jour l'en-tête du tableau
        document.querySelector('#results-table thead').innerHTML = `
            <tr>
                <th>Tronçon</th>
                <th>z (m)</th>
                <th>P1 (bar)</th>
                <th>QG (m³/h)</th>
                <th>ρg (kg/m³)</th>
                <th>M (kg/s)</th>
                <th>x</th>
                <th>G (kg/m²/s)</th>
                <th>Xtt</th>
                <th>Rg</th>
                <th>ρ (kg/m³)</th>
                <th>Régime</th>
                <th>ΔP total (bar)</th>
                <th>P sortie (bar)</th>
                <th>C CO₂ (mol/L)</th>
            </tr>
        `;
    }
    
    tableBody.innerHTML = tableHTML;
    console.log('📋 Tableau mis à jour');
}