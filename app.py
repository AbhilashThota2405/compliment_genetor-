import os
from flask import Flask, render_template, request, jsonify
from sqlalchemy.sql.expression import func
import google.generativeai as genai
from models import db, Compliment

# Configure Gemini AI
GEMINI_API_KEY = "AIzaSyCXDBxPipJC1qX2Ukn11OrgdfaNLiGnd5o"
genai.configure(api_key=GEMINI_API_KEY)
ai_model = genai.GenerativeModel('gemini-1.5-flash')

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///compliments.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

def seed_database():
    if Compliment.query.count() == 0:
        initial_compliments = [
            "Your smile is contagious.",
            "You look great today.",
            "You're a smart cookie.",
            "I bet you make babies smile.",
            "You have impeccable manners.",
            "I like your style.",
            "You have the best laugh.",
            "I appreciate you.",
            "You are enough.",
            "You're strong."
        ]
        for text in initial_compliments:
            db.session.add(Compliment(text=text))
        db.session.commit()

with app.app_context():
    db.create_all()
    seed_database()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/favorites')
def favorites():
    favs = Compliment.query.filter_by(is_favorite=True).all()
    return render_template('favorites.html', favorites=favs)

@app.route('/api/random')
def random_compliment():
    compliment = Compliment.query.order_by(func.random()).first()
    if not compliment:
        return jsonify({'error': 'No compliments found'}), 404
    return jsonify({
        'id': compliment.id,
        'text': compliment.text,
        'is_favorite': compliment.is_favorite
    })

@app.route('/api/favorite/<int:id>', methods=['POST'])
def toggle_favorite(id):
    compliment = Compliment.query.get_or_404(id)
    data = request.get_json()
    compliment.is_favorite = data.get('is_favorite', not compliment.is_favorite)
    db.session.commit()
    return jsonify({'success': True, 'is_favorite': compliment.is_favorite})

@app.route('/api/add', methods=['POST'])
def add_compliment():
    data = request.get_json()
    text = data.get('text', '').strip()
    if text:
        new_comp = Compliment(text=text)
        db.session.add(new_comp)
        db.session.commit()
        return jsonify({'success': True, 'id': new_comp.id, 'text': new_comp.text})
    return jsonify({'success': False, 'error': 'No text provided'}), 400

@app.route('/api/chat', methods=['POST'])
def chat_bot():
    data = request.get_json()
    user_msg = data.get('message', '').strip()
    
    prompt = f"You are a very sweet, witty, and uplifting 'Compliment Bot' on a website. The user says: '{user_msg}'. Keep your response shorter than 3 sentences. Be extraordinarily kind and complimentary without being overly cheesy."
    
    try:
        response = ai_model.generate_content(prompt)
        return jsonify({'reply': response.text})
    except Exception as e:
        print(f"Error calling Gemini: {e}")
        return jsonify({'reply': "I'm having a little trouble finding my words, but I just want you to know you're absolutely amazing."})

if __name__ == '__main__':
    app.run(debug=True)
