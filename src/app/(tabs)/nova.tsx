import React, { useReducer } from 'react';
import { ScrollView, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { FormField } from '../../components/FormField';
import { PickerField } from '../../components/PickerField';
import { SwitchField } from '../../components/SwitchField';
import { Button } from '../../components/Button';
import { LoadingOverlay } from '../../components/LoadingOverlay';
import { validators } from '../../utils/validators';
import { useTheme } from '../../hooks/useTheme';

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
  | { type: 'SET_FIELD'; field: string; value: any }
  | { type: 'SET_ERROR'; field: string; error: string | null }
  | { type: 'SET_ERRORS'; errors: { [key: string]: string | null } };

const initialState: State = {
  values: {
    description: '',
    amount: '',
    categoryId: '',
    date: new Date().toLocaleDateString('pt-BR'),
    type: 'expense',
    note: '',
  },
  errors: {},
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_FIELD':
      return {
        ...state,
        values: { ...state.values, [action.field]: action.value },
      };
    case 'SET_ERROR':
      return {
        ...state,
        errors: { ...state.errors, [action.field]: action.error },
      };
    case 'SET_ERRORS':
      return {
        ...state,
        errors: action.errors,
      };
    default:
      return state;
  }
}

export default function NovaScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { colors } = useTheme();
  const [state, dispatch] = useReducer(reducer, initialState);

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data as { id: number; name: string }[];
    },
  });

  const mutation = useMutation({
    mutationFn: async (payload: any) => {
      return api.post('/transactions', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      Alert.alert('Sucesso', 'Transação salva com sucesso!');
      router.replace('/(tabs)');
    },
    onError: () => {
      Alert.alert('Erro', 'Não foi possível salvar a transação.');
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

  const handleSave = async () => {
    const errors: { [key: string]: string | null } = {
      description: validateField('description', state.values.description),
      amount: validateField('amount', state.values.amount),
      categoryId: validateField('categoryId', state.values.categoryId),
      date: validateField('date', state.values.date),
      note: validateField('note', state.values.note),
    };

    const hasError = Object.values(errors).some((e) => e !== null);
    if (hasError) return;

    const payload = {
      ...state.values,
      amount: parseFloat(state.values.amount.replace(',', '.')),
      categoryId: Number(state.values.categoryId),
      date: state.values.date.split('/').reverse().join('-'), // DD/MM/AAAA -> YYYY-MM-DD
    };
    
    mutation.mutate(payload);
  };

  return (
    <ScrollView 
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
    >
      <LoadingOverlay visible={mutation.isPending} />
      <FormField
        label="Descrição"
        value={state.values.description}
        onChangeText={(v) => dispatch({ type: 'SET_FIELD', field: 'description', value: v })}
        onBlur={() => validateField('description', state.values.description)}
        error={state.errors.description}
        placeholder="Ex: Almoço"
      />
      <FormField
        label="Valor"
        value={state.values.amount}
        onChangeText={(v) => dispatch({ type: 'SET_FIELD', field: 'amount', value: v })}
        onBlur={() => validateField('amount', state.values.amount)}
        error={state.errors.amount}
        keyboardType="numeric"
        placeholder="0,00"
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
        placeholder="DD/MM/AAAA"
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
        label="Observação (opcional)"
        value={state.values.note}
        onChangeText={(v) => dispatch({ type: 'SET_FIELD', field: 'note', value: v })}
        onBlur={() => validateField('note', state.values.note)}
        error={state.errors.note}
        multiline
        numberOfLines={3}
        style={{ height: 80 }}
      />
      <Button title="Salvar" onPress={handleSave} loading={mutation.isPending} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
});
