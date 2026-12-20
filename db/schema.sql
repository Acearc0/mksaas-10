-- Golden Stalk database backup
-- Exported at: 2026-12-19T11:40:16.803Z
-- Tables: 12, rows: 17146

SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;

BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'user_profile'
      AND n.nspname = current_schema()
  ) THEN
    CREATE TYPE user_profile AS (user_id character varying);
  END IF;
END
$$;

CREATE TABLE "product" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "slug" character varying(160) NOT NULL,
  "name" character varying(200) NOT NULL,
  "subtitle" character varying(240) NOT NULL,
  "description" text NOT NULL,
  "story" text NOT NULL,
  "category" character varying(40) NOT NULL,
  "price_cents" integer NOT NULL,
  "compare_at_cents" integer,
  "currency" character varying(8) DEFAULT 'USD'::character varying NOT NULL,
  "image_url" text NOT NULL,
  "dimensions" character varying(80) NOT NULL,
  "edition" character varying(80) NOT NULL,
  "craft_time" character varying(80) NOT NULL,
  "materials" text NOT NULL,
  "badge" character varying(80),
  "stock" integer DEFAULT 0 NOT NULL,
  "featured" boolean DEFAULT false NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "_created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END,
  "_updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_updated_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END
);

CREATE TABLE "shop_order" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "order_number" character varying(32) NOT NULL,
  "customer_name" character varying(160) NOT NULL,
  "customer_email" character varying(200) NOT NULL,
  "customer_phone" character varying(40),
  "shipping_address" jsonb NOT NULL,
  "subtotal_cents" integer NOT NULL,
  "shipping_cents" integer NOT NULL,
  "total_cents" integer NOT NULL,
  "currency" character varying(8) DEFAULT 'USD'::character varying NOT NULL,
  "status" character varying(32) DEFAULT 'pending_payment'::character varying NOT NULL,
  "payment_status" character varying(32) DEFAULT 'unpaid'::character varying NOT NULL,
  "fulfillment_status" character varying(32) DEFAULT 'unfulfilled'::character varying NOT NULL,
  "notes" text,
  "is_demo" boolean DEFAULT false NOT NULL,
  "tracking_number" character varying(120),
  "carrier" character varying(80),
  "paid_at" timestamp(3) with time zone,
  "shipped_at" timestamp(3) with time zone,
  "delivered_at" timestamp(3) with time zone,
  "_created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END,
  "_updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_updated_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END
);

CREATE TABLE "order_item" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "order_id" uuid NOT NULL,
  "product_id" uuid,
  "product_name" character varying(200) NOT NULL,
  "product_slug" character varying(160) NOT NULL,
  "image_url" text NOT NULL,
  "unit_price_cents" integer NOT NULL,
  "quantity" integer NOT NULL,
  "line_total_cents" integer NOT NULL,
  "_created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END,
  "_updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_updated_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END
);

CREATE TABLE "payment" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "order_id" uuid NOT NULL,
  "amount_cents" integer NOT NULL,
  "currency" character varying(8) DEFAULT 'USD'::character varying NOT NULL,
  "status" character varying(24) DEFAULT 'succeeded'::character varying NOT NULL,
  "method" character varying(40) DEFAULT 'card'::character varying NOT NULL,
  "transaction_ref" character varying(80) NOT NULL,
  "card_brand" character varying(40) NOT NULL,
  "card_last4" character varying(4) NOT NULL,
  "_created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END,
  "_updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_updated_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END
);

CREATE TABLE "shipment" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "order_id" uuid NOT NULL,
  "carrier" character varying(80) NOT NULL,
  "tracking_number" character varying(120) NOT NULL,
  "status" character varying(32) DEFAULT 'in_transit'::character varying NOT NULL,
  "shipped_at" timestamp(3) with time zone,
  "delivered_at" timestamp(3) with time zone,
  "_created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END,
  "_updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_updated_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END
);

CREATE TABLE "order_event" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "order_id" uuid NOT NULL,
  "event_type" character varying(40) NOT NULL,
  "title" character varying(160) NOT NULL,
  "detail" text,
  "_created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END,
  "_updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_updated_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END
);

CREATE TABLE "analytics_event" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "visitor_id" character varying(64) NOT NULL,
  "session_id" character varying(64) NOT NULL,
  "event_type" character varying(48) NOT NULL,
  "page_path" character varying(255) DEFAULT ''::character varying NOT NULL,
  "page_title" character varying(200),
  "referrer" text,
  "source_channel" character varying(40) DEFAULT 'direct'::character varying NOT NULL,
  "utm_source" character varying(120),
  "utm_medium" character varying(120),
  "utm_campaign" character varying(120),
  "country" character varying(80) DEFAULT 'Unknown'::character varying NOT NULL,
  "region" character varying(80),
  "city" character varying(80),
  "device_type" character varying(24) DEFAULT 'desktop'::character varying NOT NULL,
  "browser" character varying(64),
  "os" character varying(64),
  "product_id" uuid,
  "product_slug" character varying(160),
  "product_name" character varying(200),
  "value_cents" integer,
  "currency" character varying(8),
  "order_number" character varying(32),
  "metadata" jsonb,
  "is_demo" boolean DEFAULT false NOT NULL,
  "occurred_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END,
  "_updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_updated_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END
);

CREATE TABLE "analytics_visitor" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "visitor_id" character varying(64) NOT NULL,
  "first_seen_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "last_seen_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "first_landing_page" character varying(255),
  "first_referrer" text,
  "first_source_channel" character varying(40) DEFAULT 'direct'::character varying NOT NULL,
  "first_utm_source" character varying(120),
  "first_utm_medium" character varying(120),
  "first_utm_campaign" character varying(120),
  "country" character varying(80) DEFAULT 'Unknown'::character varying NOT NULL,
  "region" character varying(80),
  "city" character varying(80),
  "device_type" character varying(24) DEFAULT 'desktop'::character varying NOT NULL,
  "browser" character varying(64),
  "os" character varying(64),
  "session_count" integer DEFAULT 1 NOT NULL,
  "page_view_count" integer DEFAULT 0 NOT NULL,
  "is_demo" boolean DEFAULT false NOT NULL,
  "_created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END,
  "_updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_updated_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END
);

CREATE TABLE "source_survey" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "visitor_id" character varying(64) NOT NULL,
  "source_key" character varying(32) NOT NULL,
  "source_label" character varying(120) NOT NULL,
  "detail" character varying(240),
  "is_demo" boolean DEFAULT false NOT NULL,
  "submitted_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END,
  "_updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_updated_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END
);

CREATE TABLE "contact_message" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "name" character varying(120) NOT NULL,
  "email" character varying(200) NOT NULL,
  "topic" character varying(32) DEFAULT 'general'::character varying NOT NULL,
  "message" text NOT NULL,
  "status" character varying(24) DEFAULT 'new'::character varying NOT NULL,
  "admin_note" text,
  "visitor_id" character varying(64),
  "page_path" character varying(255),
  "is_demo" boolean DEFAULT false NOT NULL,
  "replied_at" timestamp(3) with time zone,
  "_created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END,
  "_updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_updated_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END
);

CREATE TABLE "admin_user" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "email" character varying(200) NOT NULL,
  "name" character varying(120) NOT NULL,
  "password_hash" character varying(255) NOT NULL,
  "password_salt" character varying(128) NOT NULL,
  "_created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END,
  "_updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_updated_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END
);

CREATE TABLE "admin_session" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "admin_id" uuid NOT NULL,
  "token_hash" character varying(128) NOT NULL,
  "expires_at" timestamp(3) with time zone NOT NULL,
  "_created_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_created_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END,
  "_updated_at" timestamp(3) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "_updated_by" user_profile DEFAULT CASE WHEN (current_setting('app.user_id'::text, true) = ''::text) THEN NULL::user_profile ELSE (concat('(', current_setting('app.user_id'::text, true), ')'))::user_profile END
);

ALTER TABLE "product" ADD CONSTRAINT "product_pkey" PRIMARY KEY (id);

ALTER TABLE "shop_order" ADD CONSTRAINT "shop_order_pkey" PRIMARY KEY (id);

ALTER TABLE "order_item" ADD CONSTRAINT "order_item_pkey" PRIMARY KEY (id);

ALTER TABLE "payment" ADD CONSTRAINT "payment_pkey" PRIMARY KEY (id);

ALTER TABLE "shipment" ADD CONSTRAINT "shipment_pkey" PRIMARY KEY (id);

ALTER TABLE "shipment" ADD CONSTRAINT "shipment_order_id_key" UNIQUE (order_id);

ALTER TABLE "order_event" ADD CONSTRAINT "order_event_pkey" PRIMARY KEY (id);

ALTER TABLE "analytics_event" ADD CONSTRAINT "analytics_event_pkey" PRIMARY KEY (id);

ALTER TABLE "analytics_visitor" ADD CONSTRAINT "analytics_visitor_pkey" PRIMARY KEY (id);

ALTER TABLE "source_survey" ADD CONSTRAINT "source_survey_pkey" PRIMARY KEY (id);

ALTER TABLE "contact_message" ADD CONSTRAINT "contact_message_pkey" PRIMARY KEY (id);

ALTER TABLE "admin_user" ADD CONSTRAINT "admin_user_pkey" PRIMARY KEY (id);

ALTER TABLE "admin_session" ADD CONSTRAINT "admin_session_pkey" PRIMARY KEY (id);

CREATE INDEX idx_product_category ON product USING btree (category);

CREATE INDEX idx_product_featured ON product USING btree (featured);

CREATE UNIQUE INDEX idx_product_slug ON product USING btree (slug);

CREATE INDEX idx_shop_order_created_at ON shop_order USING btree (_created_at);

CREATE INDEX idx_shop_order_email ON shop_order USING btree (customer_email);

CREATE UNIQUE INDEX idx_shop_order_number ON shop_order USING btree (order_number);

CREATE INDEX idx_shop_order_status ON shop_order USING btree (status);

CREATE INDEX idx_order_item_order_id ON order_item USING btree (order_id);

CREATE INDEX idx_payment_order_id ON payment USING btree (order_id);

CREATE INDEX idx_order_event_order_id ON order_event USING btree (order_id);

CREATE INDEX idx_analytics_event_country ON analytics_event USING btree (country);

CREATE INDEX idx_analytics_event_device ON analytics_event USING btree (device_type);

CREATE INDEX idx_analytics_event_occurred_at ON analytics_event USING btree (occurred_at);

CREATE INDEX idx_analytics_event_product_slug ON analytics_event USING btree (product_slug);

CREATE INDEX idx_analytics_event_session_id ON analytics_event USING btree (session_id);

CREATE INDEX idx_analytics_event_source ON analytics_event USING btree (source_channel);

CREATE INDEX idx_analytics_event_type ON analytics_event USING btree (event_type);

CREATE INDEX idx_analytics_event_visitor_id ON analytics_event USING btree (visitor_id);

CREATE INDEX idx_analytics_visitor_country ON analytics_visitor USING btree (country);

CREATE INDEX idx_analytics_visitor_first_seen_at ON analytics_visitor USING btree (first_seen_at);

CREATE INDEX idx_analytics_visitor_source ON analytics_visitor USING btree (first_source_channel);

CREATE UNIQUE INDEX idx_analytics_visitor_visitor_id ON analytics_visitor USING btree (visitor_id);

CREATE INDEX idx_source_survey_source_key ON source_survey USING btree (source_key);

CREATE INDEX idx_source_survey_submitted_at ON source_survey USING btree (submitted_at);

CREATE UNIQUE INDEX idx_source_survey_visitor_id ON source_survey USING btree (visitor_id);

CREATE INDEX idx_contact_message_created_at ON contact_message USING btree (_created_at);

CREATE INDEX idx_contact_message_email ON contact_message USING btree (email);

CREATE INDEX idx_contact_message_status ON contact_message USING btree (status);

CREATE UNIQUE INDEX idx_admin_user_email ON admin_user USING btree (email);

CREATE INDEX idx_admin_session_admin_id ON admin_session USING btree (admin_id);

CREATE UNIQUE INDEX idx_admin_session_token_hash ON admin_session USING btree (token_hash);

COMMENT ON COLUMN "shop_order"."shipping_address" IS '@type { line1: string, line2?: string, city: string, region: string, postalCode: string, country: string }';

COMMENT ON COLUMN "analytics_event"."metadata" IS '@type { source?: string, detail?: string, itemCount?: number }';

ALTER TABLE "order_item" ADD CONSTRAINT "order_item_order_id_fkey" FOREIGN KEY (order_id) REFERENCES shop_order(id) ON DELETE CASCADE;

ALTER TABLE "order_item" ADD CONSTRAINT "order_item_product_id_fkey" FOREIGN KEY (product_id) REFERENCES product(id);

ALTER TABLE "payment" ADD CONSTRAINT "payment_order_id_fkey" FOREIGN KEY (order_id) REFERENCES shop_order(id) ON DELETE CASCADE;

ALTER TABLE "shipment" ADD CONSTRAINT "shipment_order_id_fkey" FOREIGN KEY (order_id) REFERENCES shop_order(id) ON DELETE CASCADE;

ALTER TABLE "order_event" ADD CONSTRAINT "order_event_order_id_fkey" FOREIGN KEY (order_id) REFERENCES shop_order(id) ON DELETE CASCADE;

ALTER TABLE "admin_session" ADD CONSTRAINT "admin_session_admin_id_fkey" FOREIGN KEY (admin_id) REFERENCES admin_user(id) ON DELETE CASCADE;

COMMIT;

