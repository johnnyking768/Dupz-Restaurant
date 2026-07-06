export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type AppRole = "customer" | "kitchen" | "staff" | "manager" | "admin";
export type OrderStatus =
  | "placed"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "completed"
  | "cancelled";
export type OrderType = "delivery" | "pickup" | "dine_in";
export type PaymentStatus = "pending" | "paid" | "refunded";
export type PaymentProvider = "stripe" | "demo";
export type ReservationStatus = "pending" | "confirmed" | "seated" | "completed" | "cancelled";
export type CouponType = "percent" | "flat";
export type ReviewStatus = "published" | "pending" | "removed";
export type ChatStatus = "open" | "waiting" | "closed";
export type ChatSender = "customer" | "agent" | "bot";
export type TierName = "Bronze" | "Silver" | "Gold" | "Platinum";
export type GalleryImageCategory = "dish" | "dining_room" | "bar" | "team" | "event";

type Table<Row> = {
  Row: Row;
  Insert: Partial<Row>;
  Update: Partial<Row>;
  Relationships: [];
};

export type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: AppRole;
  loyalty_points: number;
  tier: TierName;
  notification_prefs: Json;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow>;
      addresses: Table<{
        id: string;
        user_id: string;
        label: string;
        line1: string;
        line2: string | null;
        city: string;
        state: string;
        postal_code: string;
        latitude: number | null;
        longitude: number | null;
        is_default: boolean;
        created_at: string;
        updated_at: string;
      }>;
      categories: Table<{
        id: string;
        name: string;
        slug: string;
        sort_order: number;
        created_at: string;
        updated_at: string;
      }>;
      menu_items: Table<{
        id: string;
        category_id: string;
        name: string;
        slug: string;
        description: string;
        long_description: string;
        price: number;
        rating: number;
        review_count: number;
        image_url: string;
        ingredients: string[];
        dietary: string[];
        calories: number | null;
        spice_level: number;
        prep_minutes: number;
        popular: boolean;
        featured: boolean;
        is_new: boolean;
        available: boolean;
        created_at: string;
        updated_at: string;
      }>;
      carts: Table<{
        id: string;
        user_id: string | null;
        session_id: string | null;
        created_at: string;
        updated_at: string;
      }>;
      cart_items: Table<{
        id: string;
        cart_id: string;
        menu_item_id: string;
        quantity: number;
        unit_price: number;
        customizations: Json;
        created_at: string;
        updated_at: string;
      }>;
      coupons: Table<{
        id: string;
        code: string;
        type: CouponType;
        value: number;
        expires_at: string;
        usage_limit: number;
        used: number;
        min_order_value: number;
        active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      restaurant_tables: Table<{
        id: string;
        name: string;
        capacity: number;
        zone: string;
        active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      orders: Table<{
        id: string;
        user_id: string | null;
        customer_name: string;
        customer_email: string;
        address_id: string | null;
        type: OrderType;
        status: OrderStatus;
        subtotal: number;
        tax: number;
        delivery_fee: number;
        tip: number;
        discount: number;
        total: number;
        coupon_id: string | null;
        scheduled_for: string;
        eta_minutes: number;
        payment_status: PaymentStatus;
        payment_provider: PaymentProvider;
        stripe_session_id: string | null;
        delivery_latitude: number | null;
        delivery_longitude: number | null;
        driver_name: string | null;
        created_at: string;
        updated_at: string;
      }>;
      order_items: Table<{
        id: string;
        order_id: string;
        menu_item_id: string | null;
        name: string;
        quantity: number;
        price: number;
        image_url: string | null;
        customizations: Json;
        created_at: string;
      }>;
      reservations: Table<{
        id: string;
        user_id: string | null;
        customer_name: string;
        email: string;
        phone: string;
        table_id: string;
        date: string;
        time: string;
        party_size: number;
        status: ReservationStatus;
        requests: string | null;
        created_at: string;
        updated_at: string;
      }>;
      loyalty_transactions: Table<{
        id: string;
        user_id: string;
        points: number;
        description: string;
        order_id: string | null;
        created_at: string;
      }>;
      reviews: Table<{
        id: string;
        user_id: string | null;
        menu_item_id: string | null;
        customer_name: string;
        rating: number;
        title: string;
        body: string;
        status: ReviewStatus;
        response: string | null;
        created_at: string;
        updated_at: string;
      }>;
      chat_sessions: Table<{
        id: string;
        user_id: string | null;
        customer_name: string;
        email: string;
        status: ChatStatus;
        assigned_agent: string | null;
        created_at: string;
        updated_at: string;
      }>;
      chat_messages: Table<{
        id: string;
        session_id: string;
        sender: ChatSender;
        sender_name: string;
        body: string;
        created_at: string;
      }>;
      staff_profiles: Table<{
        id: string;
        user_id: string;
        title: string;
        phone: string | null;
        activity: string | null;
        active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      staff_shifts: Table<{
        id: string;
        user_id: string;
        starts_at: string;
        ends_at: string;
        station: string;
        notes: string | null;
        created_at: string;
        updated_at: string;
      }>;
      delivery_zones: Table<{
        id: string;
        name: string;
        fee: number;
        eta_minutes: number;
        minimum_order: number;
        active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      restaurant_settings: Table<{
        id: string;
        name: string;
        phone: string;
        email: string;
        address: string;
        hours: Json;
        tax_rate: number;
        delivery_radius_miles: number;
        map_embed: string;
        created_at: string;
        updated_at: string;
      }>;
      newsletter_subscriptions: Table<{
        id: string;
        email: string;
        source: string;
        status: "subscribed" | "unsubscribed";
        created_at: string;
        updated_at: string;
      }>;
      gallery_images: Table<{
        id: string;
        bucket_id: string;
        storage_path: string | null;
        image_url: string;
        alt: string;
        category: GalleryImageCategory;
        caption: string | null;
        sort_order: number;
        active: boolean;
        created_at: string;
        updated_at: string;
      }>;
      order_status_events: Table<{
        id: string;
        order_id: string;
        status: OrderStatus;
        note: string | null;
        actor_id: string | null;
        actor_role: AppRole | null;
        created_at: string;
      }>;
    };
    Views: Record<string, never>;
    Functions: {
      current_app_role: {
        Args: Record<string, never>;
        Returns: AppRole;
      };
      is_admin_role: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      is_ops_role: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      is_kitchen_role: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      is_internal_role: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: {
      app_role: AppRole;
      order_status: OrderStatus;
      order_type: OrderType;
      payment_status: PaymentStatus;
      payment_provider: PaymentProvider;
      reservation_status: ReservationStatus;
      coupon_type: CouponType;
      review_status: ReviewStatus;
      chat_status: ChatStatus;
      chat_sender: ChatSender;
      tier_name: TierName;
      gallery_image_category: GalleryImageCategory;
    };
    CompositeTypes: Record<string, never>;
  };
};
