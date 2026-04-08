from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Compliment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    text = db.Column(db.String(500), nullable=False)
    is_favorite = db.Column(db.Boolean, default=False)
