import React, { useState, useReducer } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { Button } from '../../components/Button';
import { LoadingOverlay } from '../../components/LoadingOverlay';
import { FormField } from '../../components/FormField';
import { PickerField } from '../../components/PickerField';
import { SwitchField } from '../../components/SwitchField';
import { validators } from '../../utils/validators';
import { formatDateToDisplay } from '../../utils/dates';
import { useTheme } from '../../hooks/useTheme';

type Transaction = {
  id: number;
  description: string;
  amount: number;
  categoryId: number;
  date: string;
  type: 'income' | 'expense';
  note?: string;
};

type State = {
  values: {
    description: string;
    amount: string;
    categoryId: string | number;
    date: string;
    type: 'income' | 'expense';
    note: string;
  };
  errors: {
    [key: string]: string | null;
  };
};

type Action =
  | { type: 'SET_VALUES'; values: State['values'] }
  | { type: 'SET_FIELD'; field: string; value: any }
  | { type: 'SET_ERROR'; field: string; error: string | null };

const initialState: State = {
  values: {
    description: '',
    amount: '',
    categoryId: '',
    date: '',
    type: 'expense',
    note: '',
  },
  errors: {},
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_VALUES':
      return { ...state, values: action.values, errors: {} };
    case 'SET_FIELD':
      return { ...state, values: { ...state.values, [action.field]: action.value } };
    case 'SET_ERROR':
      return { ...state, errors: { ...state.errors, [action.field]: action.error } };
    default:
      return state;
  }
}

export default function TransacaoDetalhesScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors } = useTheme();
  const [editing, setEditing] = useState(false);
  const [state, dispatch] = useReducer(reducer, initialState);

  const { isLoading: isLoadingData } = useQuery({
    queryKey: ['transaction', id],
    queryFn: async () => {
      const transRes = await api.get<Transaction>(`/transactions/${id}`);
      const trans = transRes.data;
      dispatch({
        type: 'SET_VALUES',
        values: {
          description: trans.description,
          amount: trans.amount.toString().replace('.', ','),
          categoryId: trans.categoryId,
          date: formatDateToDisplay(trans.date),
          type: trans.type,
          note: trans.note || '',
        },
      });
      return trans;
    },
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data as { id: number; name: string }[];
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (payload: any) => {
      return api.put(`/transactions/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['transaction', id] });
      Alert.alert('Sucesso', 'Transação atualizada!');
      setEditing(false);
    },
    onError: () => {
      Alert.alert('Erro', 'Não foi possível atualizar.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return api.delete(`/transactions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      Alert.alert('Sucesso', 'Transação excluída!');
      router.replace('/(tabs)');
    },
    onError: () => {
      Alert.alert('Erro', 'Não foi possível excluir.');
    },
  });

  const validateField = (field: string, value: any) => {
    let error = null;
    switch (field) {
      case 'description':
        error = validators.required(value) || validators.minLength(3)(value);
        break;
      case 'amount':
        error = validators.required(value) || validators.positiveNumber(value);
        break;
      case 'categoryId':
        error = validators.required(value);
        break;
      case 'date':
        error = validators.required(value) || validators.date(value);
        break;
      case 'note':
        error = validators.maxLength(150)(value);
        break;
    }
    dispatch({ type: 'SET_ERROR', field, error });
    return error;
  };

  const handleUpdate = async () => {
    const errors = {
      description: validateField('description', state.values.description),
      amount: validateField('amount', state.values.amount),
      categoryId: validateField('categoryId', state.values.categoryId),
      date: validateField('date', state.values.date),
      note: validateField('note', state.values.note),
    };

    if (Object.values(errors).some((e) => e !== null)) return;

    const payload = {
      ...state.values,
      amount: parseFloat(state.values.amount.replace(',', '.')),
      categoryId: Number(state.values.categoryId),
      date: state.values.date.split('/').reverse().join('-'),
    };
    updateMutation.mutate(payload);
  };

  const handleDelete = () => {
    Alert.alert('Confirmar', 'Deseja realmente excluir esta transação?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => deleteMutation.mutate(),
      },
    ]);
  };

  const isLoading = isLoadingData || updateMutation.isPending || deleteMutation.isPending;

  if (isLoading && !editing) return <LoadingOverlay visible={true} />;

  const categoryName = categories.find((c) => c.id === Number(state.values.categoryId))?.name;

  return (
    <ScrollView 
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
    >
      <LoadingOverlay visible={isLoading} />
      {editing ? (
        <>
          <FormField
            label="Descrição"
            value={state.values.description}
            onChangeText={(v) => dispatch({ type: 'SET_FIELD', field: 'description', value: v })}
            onBlur={() => validateField('description', state.values.description)}
            error={state.errors.description}
          />
          <FormField
            label="Valor"
            value={state.values.amount}
            onChangeText={(v) => dispatch({ type: 'SET_FIELD', field: 'amount', value: v })}
            onBlur={() => validateField('amount', state.values.amount)}
            error={state.errors.amount}
            keyboardType="numeric"
          />
          <PickerField
            label="Categoria"
            selectedValue={state.values.categoryId}
            onValueChange={(v) => dispatch({ type: 'SET_FIELD', field: 'categoryId', value: v })}
            error={state.errors.categoryId}
            options={categories.map((c) => ({ label: c.name, value: c.id }))}
          />
          <FormField
            label="Data"
            value={state.values.date}
            onChangeText={(v) => dispatch({ type: 'SET_FIELD', field: 'date', value: v })}
            onBlur={() => validateField('date', state.values.date)}
            error={state.errors.date}
          />
          <SwitchField
            label="Tipo"
            value={state.values.type === 'income'}
            onValueChange={(v) =>
              dispatch({ type: 'SET_FIELD', field: 'type', value: v ? 'income' : 'expense' })
            }
            valueLabel={state.values.type === 'income' ? 'Receita' : 'Despesa'}
          />
          <FormField
            label="Observação"
            value={state.values.note}
            onChangeText={(v) => dispatch({ type: 'SET_FIELD', field: 'note', value: v })}
            onBlur={() => validateField('note', state.values.note)}
            error={state.errors.note}
            multiline
          />
          <Button title="Salvar Alterações" onPress={handleUpdate} />
          <Button title="Cancelar" type="secondary" onPress={() => setEditing(false)} />
        </>
      ) : (
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={[styles.label, { color: colors.muted }]}>Descrição</Text>
          <Text style={[styles.value, { color: colors.text }]}>{state.values.description}</Text>

          <Text style={[styles.label, { color: colors.muted }]}>Valor</Text>
          <Text
            style={[
              styles.amount,
              { color: state.values.type === 'income' ? colors.income : colors.expense },
            ]}
          >
            {state.values.type === 'income' ? '+' : '-'} {state.values.amount}
          </Text>

          <Text style={[styles.label, { color: colors.muted }]}>Categoria</Text>
          <Text style={[styles.value, { color: colors.text }]}>{categoryName}</Text>

          <Text style={[styles.label, { color: colors.muted }]}>Data</Text>
          <Text style={[styles.value, { color: colors.text }]}>{state.values.date}</Text>

          {state.values.note ? (
            <>
              <Text style={[styles.label, { color: colors.muted }]}>Observação</Text>
              <Text style={[styles.value, { color: colors.text }]}>{state.values.note}</Text>
            </>
          ) : null}

          <View style={styles.actions}>
            <Button title="Editar" onPress={() => setEditing(true)} />
            <Button title="Excluir" type="danger" onPress={handleDelete} />
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  card: {
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 12,
    marginTop: 12,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
  },
  amount: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  actions: {
    marginTop: 24,
  },
});
