-- Alerte « positions incohérentes » : le client (scan du QR) et le livreur (saisie du code)
-- sont trop éloignés au moment de la remise. Migration écrite à la main (comme 0004 et 0005).
ALTER TYPE "public"."security_alert_type" ADD VALUE IF NOT EXISTS 'GPS_DISTANCE_MISMATCH';
