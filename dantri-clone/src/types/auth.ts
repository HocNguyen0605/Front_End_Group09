export interface UserProfile {
    name: string;
    email: string;
    birthDate?: string;
    gender?: string;
    phone?: string;
}

export interface StoredAccount extends UserProfile {
    password: string;
}
