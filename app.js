let auctions = [];
let selectedAuction = null;

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleString();
}

function renderAuctions() {
    const list = document.getElementById('auction-list');
    list.innerHTML = '';
    auctions.forEach(a => {
        const card = document.createElement('div');
        card.className = 'auction-card';
        card.innerHTML = `
            <h3>${a.item}</h3>
            <p><b>By:</b> ${a.business}</p>
            <p><b>Current Bid:</b> $${a.currentBid}</p>
            <p><b>Ends:</b> ${formatDate(a.end)}</p>
            <small>${a.desc}</small>
        `;
        card.onclick = () => showAuctionDetail(a.id);
        list.appendChild(card);
    });
}

function showAuctionDetail(id) {
    selectedAuction = auctions.find(a => a.id === id);
    document.getElementById('auction-list').style.display = 'none';
    document.getElementById('auction-detail').classList.remove('hidden');
    updateAuctionDetail();
}

function updateAuctionDetail() {
    const dataDiv = document.getElementById('auction-data');
    if (selectedAuction) {
        dataDiv.innerHTML = `
            <h2>${selectedAuction.item}</h2>
            <p><b>Business:</b> ${selectedAuction.business}</p>
            <p><b>Description:</b> ${selectedAuction.desc}</p>
            <p><b>Current Bid:</b> $${selectedAuction.currentBid}</p>
            <p><b>Ends:</b> ${formatDate(selectedAuction.end)}</p>
        `;
    }
    document.getElementById('bid-message').textContent = "";
}

document.addEventListener('DOMContentLoaded', () => {
    fetch('/api/auctions')
        .then(response => response.json())
        .then(data => {
            auctions = data;
            renderAuctions();
        });

    document.getElementById('backBtn').onclick = function() {
        document.getElementById('auction-detail').classList.add('hidden');
        document.getElementById('auction-list').style.display = 'flex';
        selectedAuction = null;
    };

    document.getElementById('bid-form').onsubmit = function(e) {
        e.preventDefault();
        const input = document.getElementById('bid-amount');
        const bid = parseFloat(input.value);
        if (!selectedAuction) return;

        fetch(/api/auctions/${selectedAuction.id}/bid, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({bid: bid})
        })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                document.getElementById('bid-message').textContent = data.error;
            } else {
                selectedAuction.currentBid = bid;
                updateAuctionDetail();
                document.getElementById('bid-message').textContent = "Bid placed!";
            }
            input.value = '';
        });
    };
});