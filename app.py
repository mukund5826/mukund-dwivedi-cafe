from flask import Flask, jsonify, request, render_template
from datetime import datetime

app = Flask(__name__)

# In-memory auction data
auctions = [
    {
        "id": 1,
        "business": "Joe's Coffee",
        "item": "Year Free Coffee",
        "desc": "Unlimited regular coffee for a year",
        "currentBid": 150,
        "end": "2025-08-01T12:00:00Z"
    },
    {
        "id": 2,
        "business": "Green Grocers",
        "item": "Veggie Basket Monthly (1 Year)",
        "desc": "Basket of fresh veggies, delivered monthly.",
        "currentBid": 75,
        "end": "2025-07-28T18:00:00Z"
    }
]

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/auctions", methods=["GET"])
def get_auctions():
    return jsonify(auctions)

@app.route("/api/auctions/<int:auction_id>", methods=["GET"])
def get_auction(auction_id):
    auction = next((a for a in auctions if a["id"] == auction_id), None)
    if not auction:
        return jsonify({"error": "Auction not found"}), 404
    return jsonify(auction)

@app.route("/api/auctions/<int:auction_id>/bid", methods=["POST"])
def place_bid(auction_id):
    data = request.get_json()
    bid_amount = data.get("bid")
    auction = next((a for a in auctions if a["id"] == auction_id), None)
    if not auction:
        return jsonify({"error": "Auction not found"}), 404
    if bid_amount is None or float(bid_amount) <= auction["currentBid"]:
        return jsonify({"error": "Bid must be higher than current one"}), 400
    auction["currentBid"] = float(bid_amount)
    return jsonify({"message": "Bid placed!", "auction": auction})

if __name__ == "__main__":
    app.run(debug=True)