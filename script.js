// Logica del Minigioco Vapore-Condensatore (script.js)

document.addEventListener('DOMContentLoaded', () => {
    // Riferimenti agli elementi HTML
    const sliders = [
        document.getElementById('valve-1'),
        document.getElementById('valve-2'),
        document.getElementById('valve-3')
    ];
    const needleElements = [
        document.getElementById('needle-1'),
        document.getElementById('needle-2'),
        document.getElementById('needle-3')
    ];
    const valueSpans = [
        document.getElementById('val-1'),
        document.getElementById('val-2'),
        document.getElementById('val-3')
    ];
    const activateButton = document.getElementById('activate-button');
    const message = document.getElementById('message');

    // Costanti e Variabili di Gioco
    const MAX_ATTEMPTS = 10;
    let attemptsLeft = MAX_ATTEMPTS;
    let targetRanges = []; // Array per le zone target [min, max] per ogni manometro

    // Le valvole influenzano gli aghi. Per rendere il gioco interessante,
    // l'ago N non è controllato *solo* dalla valvola N.
    // Esempio di matrice d'influenza (peso da 0 a 1)
    // [Valvola I, Valvola II, Valvola III]
    const influenceMatrix = [
        [0.6, 0.2, 0.2], // Ago 1 influenzato per 60% da V1, 20% da V2, 20% da V3
        [0.1, 0.7, 0.2], // Ago 2 influenzato per 10% da V1, 70% da V2, 20% da V3
        [0.3, 0.3, 0.4]  // Ago 3 influenzato per 30% da V1, 30% da V2, 40% da V3
    ];
    
    const TARGET_BAND_SIZE = 15; // Larghezza della zona verde (valori da 0 a 100)

    // --- Funzione per inizializzare il gioco ---
    function initializeGame() {
        // 1. Genera le zone target
        targetRanges = [];
        for (let i = 0; i < 3; i++) {
            // Genera il centro del target in un range sicuro (es. da 20 a 80)
            const center = Math.floor(Math.random() * 61) + 20; 
            targetRanges.push({
                min: center - Math.floor(TARGET_BAND_SIZE / 2),
                max: center + Math.floor(TARGET_BAND_SIZE / 2)
            });
        }
        
        // 2. Resetta l'interfaccia
        sliders.forEach(slider => slider.value = 50);
        updateGauges(); // Imposta gli aghi alla posizione iniziale (50)
        
        attemptsLeft = MAX_ATTEMPTS;
        message.textContent = `Tentativi Rimanenti: ${attemptsLeft}. Equilibra la pressione!`;
        message.style.color = 'var(--color-text-light)';
        activateButton.disabled = false;
        activateButton.textContent = 'ATTIVA CONDENSATORE';

        console.log("Zone Target (solo per debug):", targetRanges);
    }

    // --- Funzione che calcola la posizione dell'ago ---
    function calculateNeedlePosition(index) {
        const v1 = parseInt(sliders[0].value);
        const v2 = parseInt(sliders[1].value);
        const v3 = parseInt(sliders[2].value);

        const influence = influenceMatrix[index];
        
        // Calcola il valore effettivo dell'ago come media pesata
        const gaugeValue = (v1 * influence[0] + v2 * influence[1] + v3 * influence[2]);

        // Mappa il valore (0-100) nell'angolo di rotazione (-90deg a +90deg)
        // 0 -> -90deg, 100 -> +90deg
        const rotation = (gaugeValue / 100) * 180 - 90; 

        // Applica la rotazione all'ago
        needleElements[index].style.transform = `translateX(-50%) rotate(${rotation}deg)`;

        return gaugeValue;
    }

    // --- Funzione per aggiornare tutti gli elementi ---
    function updateGauges() {
        sliders.forEach((slider, index) => {
            valueSpans[index].textContent = slider.value; // Aggiorna il valore numerico
            calculateNeedlePosition(index); // Aggiorna la posizione dell'ago
        });
    }

    // --- Funzione per controllare la vittoria ---
    function checkEquilibrium() {
        if (activateButton.disabled) return;

        attemptsLeft--;
        
        let allInTarget = true;
        let gaugeValues = [];

        // 1. Calcola e verifica tutti gli aghi
        for (let i = 0; i < 3; i++) {
            const value = calculateNeedlePosition(i);
            gaugeValues.push(value);
            
            const target = targetRanges[i];
            
            if (value < target.min || value > target.max) {
                allInTarget = false;
            }
        }
        
        // 2. Feedback
        if (allInTarget) {
            message.textContent = "EQUILIBRIO PERFETTO! Il Condensatore è attivo! Accesso Sbloccato.";
            message.style.color = 'var(--color-steam-green)';
            activateButton.disabled = true;
            activateButton.textContent = 'ATTIVO';
        } else if (attemptsLeft <= 0) {
            message.textContent = `TROPPO TARDI! Tentativi esauriti. Codice di reset: ${targetRanges.map(t => Math.round((t.min + t.max) / 2)).join('-')}.`;
            message.style.color = 'var(--color-error-red)';
            activateButton.disabled = true;
            activateButton.textContent = 'BLOCCO';
        } else {
            let correctCount = gaugeValues.filter((val, i) => 
                val >= targetRanges[i].min && val <= targetRanges[i].max
            ).length;

            message.textContent = `Tentativi Rimanenti: ${attemptsLeft}. ${correctCount} flussi sono in zona verde. Riprova!`;
            message.style.color = 'var(--color-text-light)';
        }
    }

    // --- Event Listeners ---

    // Aggiorna la visualizzazione ad ogni movimento di valvola
    sliders.forEach(slider => {
        slider.addEventListener('input', updateGauges);
    });

    // Controlla il codice quando si preme il pulsante
    activateButton.addEventListener('click', checkEquilibrium);

    // Avvia il gioco!
    initializeGame();
});