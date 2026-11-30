export type Week = "week4" | "week3" | "week2" | "week1" | "dec31";
export type Category = "decor" | "food" | "cleaning" | "outfit" | "other";
export type GuestStatus = "invited" | "yes" | "no";
export type GiftStatus = "idea" | "bought" | "wrapped" | "given";

export interface Task { id: number; title: string; category: Category; week: Week; done: boolean }
export interface Guest { id: number; name: string; status: GuestStatus }
export interface Gift { id: number; person_id: number; title: string; price: number; status: GiftStatus }
export interface Person { id: number; name: string; interests: string; budget: number; gifts: Gift[] }
export interface Budget { planned: number; spent: number; remaining: number; gifts_total: number; gifts_given: number }
export interface GiftIdea { title: string; why: string; approx_price: number }
export interface Tradition { id: string; country: string; flag: string; title: string; text: string; try_it: string }
export interface Idea {
  id: string; title: string; emoji: string; featured: boolean; tagline: string;
  format: string; guests: string; budget: string; dress_code: string;
  decor: string[]; menu: string[]; playlist: string[];
  schedule: { time: string; what: string }[];
}
export interface EventInfo { title: string; starts_at: string; midnight: string; theme: string }

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return (res.status === 204 ? undefined : await res.json()) as T;
}

const json = (method: string, body?: unknown): RequestInit => ({ method, body: JSON.stringify(body) });

export const api = {
  event: () => req<EventInfo>("/event"),
  ideas: () => req<Idea[]>("/ideas"),
  traditions: () => req<Tradition[]>("/traditions"),
  randomTradition: () => req<Tradition>("/traditions/random"),

  tasks: () => req<Task[]>("/tasks"),
  addTask: (t: Pick<Task, "title" | "category" | "week">) => req<Task>("/tasks", json("POST", t)),
  patchTask: (id: number, p: Partial<Task>) => req<Task>(`/tasks/${id}`, json("PATCH", p)),
  deleteTask: (id: number) => req<void>(`/tasks/${id}`, { method: "DELETE" }),

  guests: () => req<Guest[]>("/guests"),
  addGuest: (name: string) => req<Guest>("/guests", json("POST", { name })),
  patchGuest: (id: number, p: Partial<Guest>) => req<Guest>(`/guests/${id}`, json("PATCH", p)),
  deleteGuest: (id: number) => req<void>(`/guests/${id}`, { method: "DELETE" }),

  people: () => req<Person[]>("/people"),
  addPerson: (p: { name: string; interests: string; budget: number }) => req<Person>("/people", json("POST", p)),
  deletePerson: (id: number) => req<void>(`/people/${id}`, { method: "DELETE" }),
  addGift: (personId: number, g: { title: string; price: number }) =>
    req<Gift>(`/people/${personId}/gifts`, json("POST", g)),
  patchGift: (id: number, p: Partial<Gift>) => req<Gift>(`/gifts/${id}`, json("PATCH", p)),
  deleteGift: (id: number) => req<void>(`/gifts/${id}`, { method: "DELETE" }),
  budget: () => req<Budget>("/gifts/budget"),
  giftIdeas: (b: { interests: string; budget: number; recipient: string }) =>
    req<{ source: "claude" | "catalog"; ideas: GiftIdea[] }>("/ai/gift-ideas", json("POST", b)),
};

export const rub = (n: number) => `${Math.round(n).toLocaleString("ru-RU")} ₽`;
