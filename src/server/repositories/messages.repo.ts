import { makeId } from "./memory-state";
import type { UserRole } from "./types";

export interface StoredBookingMessage {
  id: string;
  bookingId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  attachmentLabel?: string | null;
  attachmentUrl?: string | null;
  notifyWhatsApp: boolean;
  createdAt: string;
}

export interface CreateBookingMessageInput {
  bookingId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  body: string;
  attachmentLabel?: string | null;
  attachmentUrl?: string | null;
  notifyWhatsApp?: boolean;
}

const globalForMessages = globalThis as unknown as {
  __ontorBookingMessages?: StoredBookingMessage[];
};

function createSeedMessages(): StoredBookingMessage[] {
  const now = Date.now();
  const twoDaysAgo = new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString();
  const oneDayAgo = new Date(now - 20 * 60 * 60 * 1000).toISOString();

  return [
    {
      id: "msg_seed_1",
      bookingId: "bk_seed_1",
      senderId: "usr_admin_demo",
      senderName: "Ontor Operations Admin",
      senderRole: "ADMIN",
      body: "Assalamu Alaikum Tasnim! We have completed the technical walkthrough at The Westin Dhaka Grand Ballroom. Please review the draft ivory-and-gold stage floral layout and lighting floor plan attached below.",
      attachmentLabel: "Westin Ballroom Stage & Floor Plan (v1)",
      attachmentUrl: "/venues/westin",
      notifyWhatsApp: true,
      createdAt: twoDaysAgo,
    },
    {
      id: "msg_seed_2",
      bookingId: "bk_seed_1",
      senderId: "usr_client_demo",
      senderName: "Tasnim Rahman",
      senderRole: "CLIENT",
      body: "Thank you for sharing the layout! The stage floral arch looks great. Could we confirm the diabetic-friendly dessert tray for Table VIP-1 and place the live fuchka counter near the foyer entrance?",
      attachmentLabel: null,
      attachmentUrl: null,
      notifyWhatsApp: false,
      createdAt: oneDayAgo,
    },
  ];
}

function getMessageStore(): StoredBookingMessage[] {
  if (!globalForMessages.__ontorBookingMessages) {
    globalForMessages.__ontorBookingMessages = createSeedMessages();
  }
  return globalForMessages.__ontorBookingMessages;
}

export async function listBookingMessages(
  bookingId: string
): Promise<StoredBookingMessage[]> {
  const store = getMessageStore();
  return store
    .filter((msg) => msg.bookingId === bookingId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((msg) => ({ ...msg }));
}

export async function createBookingMessage(
  input: CreateBookingMessageInput
): Promise<StoredBookingMessage> {
  const store = getMessageStore();
  const attachmentLabel = input.attachmentLabel?.trim() || null;
  const attachmentUrl = input.attachmentUrl?.trim() || null;

  const message: StoredBookingMessage = {
    id: makeId("msg"),
    bookingId: input.bookingId,
    senderId: input.senderId,
    senderName: input.senderName.trim(),
    senderRole: input.senderRole,
    body: input.body.trim(),
    attachmentLabel,
    attachmentUrl,
    notifyWhatsApp: Boolean(input.notifyWhatsApp),
    createdAt: new Date().toISOString(),
  };

  store.push(message);
  return { ...message };
}
