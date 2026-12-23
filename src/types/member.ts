export type Member = {
  id: string;
  firstName: string;
  lastName: string;
  membershipType: "monthly" | "annual";
  joinDate: Date;
  renewalDate: Date;
  visits: Date[];
};
