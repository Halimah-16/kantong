/**
 * Data layer backed by Supabase. Every method throws an Error with a readable
 * message so the UI can show it. The demo API exposes the same methods.
 */
export function createSupabaseApi(supabase, userId) {
  const unwrap = ({ data, error }) => {
    if (error) throw new Error(error.message);
    return data;
  };

  return {
    async loadAll() {
      const [expenses, budgets, goals] = await Promise.all([
        supabase
          .from('expenses')
          .select('*')
          .order('spent_on', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(5000),
        supabase.from('budgets').select('category, amount'),
        supabase.from('goals').select('*').order('created_at', { ascending: true }),
      ]);
      return {
        expenses: unwrap(expenses),
        budgets: Object.fromEntries(unwrap(budgets).map((b) => [b.category, b.amount])),
        goals: unwrap(goals),
      };
    },

    async addExpense(input) {
      return unwrap(await supabase.from('expenses').insert({ ...input, user_id: userId }).select().single());
    },

    async deleteExpense(id) {
      unwrap(await supabase.from('expenses').delete().eq('id', id));
    },

    async saveBudget(category, amount) {
      unwrap(
        await supabase
          .from('budgets')
          .upsert({ user_id: userId, category, amount }, { onConflict: 'user_id,category' }),
      );
    },

    async addGoal(input) {
      return unwrap(await supabase.from('goals').insert({ ...input, user_id: userId }).select().single());
    },

    async updateGoalSaved(id, savedAmount) {
      return unwrap(
        await supabase.from('goals').update({ saved_amount: savedAmount }).eq('id', id).select().single(),
      );
    },

    async deleteGoal(id) {
      unwrap(await supabase.from('goals').delete().eq('id', id));
    },
  };
}
