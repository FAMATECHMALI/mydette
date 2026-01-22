-- Données de test pour le développement

-- Utilisateur de test
INSERT OR IGNORE INTO users (id, email, password_hash, name, preferred_language) 
VALUES ('test-user-1', 'test@cfasolde.com', '$2a$10$XQOhZV5jE5vX5gX5gX5gX5gX5gX5gX5gX5gX5gX5gX5gX5gX5', 'Utilisateur Test', 'fr');

-- Dettes de test (argent prêté)
INSERT OR IGNORE INTO debts (id, user_id, debtor_name, debtor_email, debtor_phone, total_amount, paid_amount, remaining_amount, description, type, status) 
VALUES 
  ('debt-1', 'test-user-1', 'Jean Dupont', 'jean@example.com', '+221 77 123 45 67', 50000, 20000, 30000, 'Prêt pour projet personnel', 'owed_to_me', 'active'),
  ('debt-2', 'test-user-1', 'Marie Diallo', 'marie@example.com', '+221 76 234 56 78', 100000, 0, 100000, 'Prêt pour commerce', 'owed_to_me', 'active'),
  ('debt-3', 'test-user-1', 'Amadou Sow', 'amadou@example.com', '+221 78 345 67 89', 25000, 25000, 0, 'Remboursé complètement', 'owed_to_me', 'paid');

-- Dettes de test (argent emprunté)
INSERT OR IGNORE INTO debts (id, user_id, debtor_name, debtor_email, total_amount, paid_amount, remaining_amount, description, type, status) 
VALUES 
  ('debt-4', 'test-user-1', 'Banque Atlantique', 'contact@ba.sn', 500000, 150000, 350000, 'Prêt personnel', 'owed_by_me', 'active');

-- Paiements de test
INSERT OR IGNORE INTO payments (id, debt_id, amount, payment_date, notes) 
VALUES 
  ('payment-1', 'debt-1', 10000, '2025-01-05 10:00:00', 'Premier paiement'),
  ('payment-2', 'debt-1', 10000, '2025-01-15 14:30:00', 'Deuxième paiement'),
  ('payment-3', 'debt-3', 25000, '2025-01-10 09:00:00', 'Paiement complet'),
  ('payment-4', 'debt-4', 50000, '2025-01-01 08:00:00', 'Mensualité janvier'),
  ('payment-5', 'debt-4', 50000, '2025-02-01 08:00:00', 'Mensualité février'),
  ('payment-6', 'debt-4', 50000, '2025-03-01 08:00:00', 'Mensualité mars');
