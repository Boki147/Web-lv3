document.addEventListener('DOMContentLoaded', () => {
    // 1. Selektori za elemente sučelja
    const tableBody = document.getElementById('tableBody');
    const searchInput = document.getElementById('searchInput');
    const filterGenre = document.getElementById('filterGenre');
    const filterCountry = document.getElementById('filterCountry');
    const filterRating = document.getElementById('filterRating');
    
    // Selektori za košaricu
    const cartBody = document.getElementById('cartBody');
    const cartSection = document.getElementById('cartSection');
    const confirmBtn = document.getElementById('confirmOrder');

    let movieData = []; // Svi filmovi iz CSV-a
    let cart = [];      // Niz za košaricu

    // 2. Učitavanje podataka 
    fetch('Data/movies.csv')
        .then(response => response.text())
        .then(csvText => {
            const results = Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                dynamicTyping: true
            });

            movieData = results.data.map(row => ({
                naslov: row.Naslov || 'N/A',
                zanr: row.Zanr || 'N/A',
                godina: row.Godina || 'N/A',
                trajanje: row.Trajanje_min ? `${row.Trajanje_min} min` : 'N/A',
                ocjena: parseFloat(row.Ocjena) || 0,
                reziser: row.Rezisery || 'Nepoznato',
                zemlja: row.Zemlja_porijekla || 'N/A'
            }));

            renderTable(movieData);
        })
        .catch(err => console.error("Greška pri učitavanju CSV-a:", err));

    // 3. Prikaz glavne tablice s gumbom "Dodaj"
    function renderTable(data) {
        let html = '';
        data.forEach(item => {
            html += `<tr>
                <td>${item.naslov}</td>
                <td>${item.zanr}</td>
                <td>${item.godina}</td>
                <td>${item.reziser}</td>
                <td>${item.trajanje}</td>
                <td>${item.zemlja}</td> 
                <td>${item.ocjena.toFixed(1)}</td>
                <td><button class="add-btn" onclick="addToCart('${item.naslov.replace(/'/g, "\\'")}')">Dodaj</button></td>
            </tr>`;
        });
        tableBody.innerHTML = html;
    }

    // 4. Logika košarice (addToCart i removeFromCart su globalne jer ih zove gumb iz HTML-a)
    window.addToCart = (naslov) => {
        const movie = movieData.find(m => m.naslov === naslov);
        
        // Provjera je li film već dodan
        if (cart.some(m => m.naslov === naslov)) {
            alert("Ovaj film je već u košarici!");
            return;
        }

        cart.push(movie);
        updateCartUI();
    };

    window.removeFromCart = (index) => {
        cart.splice(index, 1); // Ukloni element na temelju indeksa
        updateCartUI();
    };

    // 5. Osvježavanje prikaza košarice
    function updateCartUI() {
        let html = '';
        cart.forEach((item, index) => {
            html += `<tr>
                <td>${item.naslov}</td>
                <td>${item.zanr}</td>
                <td><button class="remove-btn" onclick="removeFromCart(${index})">❌</button></td>
            </tr>`;
        });
        cartBody.innerHTML = html;

        // Prikaži košaricu samo ako ima elemenata
        if (cart.length > 0) {
            cartSection.style.display = 'block';
        } else {
            cartSection.style.display = 'none';
        }
    }

    // 6. Potvrda posudbe
    confirmBtn.addEventListener('click', () => {
        if (cart.length === 0) return;

        const listaFilmova = cart.map(m => m.naslov).join('\n');
        alert(`Uspješna posudba!\n\nPosudili ste:\n${listaFilmova}`);
        
        cart = []; // Isprazni niz
        updateCartUI(); // Osvježi prikaz
    });

    // 7. Funkcija za filtriranje
    function updateTable() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedGenre = filterGenre.value;
        const selectedCountry = filterCountry.value;
        const minRating = parseFloat(filterRating.value) || 0;

        const filtered = movieData.filter(movie => {
            const matchesSearch = movie.naslov.toLowerCase().includes(searchTerm);
            const matchesGenre = selectedGenre === "" || movie.zanr.includes(selectedGenre);
            const matchesCountry = selectedCountry === "" || movie.zemlja.includes(selectedCountry);
            const matchesRating = movie.ocjena >= minRating;

            return matchesSearch && matchesGenre && matchesCountry && matchesRating;
        });

        renderTable(filtered);
    }

    // Slušači događaja za filtere
    [searchInput, filterGenre, filterCountry, filterRating].forEach(el => {
        el.addEventListener('input', updateTable);
        el.addEventListener('change', updateTable);
    });
});