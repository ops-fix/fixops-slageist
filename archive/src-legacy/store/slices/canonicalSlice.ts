/**
 * 规范数据状态管理切片
 * 处理规范数据转换、验证和治理相关状态
 */
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'; // TODO: Check if this import is used
import { canonicalService } from '@/services/api/modules/canonical'; // TODO: Check if this import is used
import { transformToCanonical } from '@/domain/usecases/transformToCanonical';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 规范数据项接口
 */
export interface CanonicalItem {
  id: string;
  source: any;
  canonical: any;
  schema: string;
  status: 'pending' | 'valid' | 'invalid' | 'transformed';
  errors?: string[];
  timestamp: string;
}

/**
 * 规范数据状态接口
 */
interface CanonicalState {
  items: CanonicalItem[];
  currentItem: CanonicalItem | null;
  loading: boolean;
  transforming: boolean;
  error?: string;
  validationResults: Record<string, any>;
}

/**
 * 初始状态
 */
const initialState: CanonicalState = {
  items: [],
  currentItem: null,
  loading: false,
  transforming: false,
  validationResults: {},
};

/**
 * 异步转换数据操作
 */
export const transformData = createAsyncThunk(
  'canonical/transformData',
  async (payload: { data: any; schema: string }, { rejectWithValue }) => {
    try {
      const result = await transformToCanonical(payload.data, payload.schema);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '数据转换失败');
    }
  }
);

/**
 * 异步验证数据操作
 */
export const validateCanonical = createAsyncThunk(
  'canonical/validate',
  async (payload: { data: any; schema: string }, { rejectWithValue }) => {
    try {
      const result = await canonicalService.validate(payload.data, payload.schema);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message || '数据验证失败');
    }
  }
);

/**
 * 异步获取规范数据列表
 */
export const fetchCanonicalItems = createAsyncThunk(
  'canonical/fetchItems',
  async (_, { rejectWithValue }) => {
    try {
      const items = await canonicalService.list();
      return items;
    } catch (error: any) {
      return rejectWithValue(error.message || '获取规范数据列表失败');
    }
  }
);

/**
 * 规范数据切片
 */
const canonicalSlice = createSlice({
  name: 'canonical',
  initialState,
  reducers: {
    /**
     * 设置当前项
     */
    setCurrentItem: (state, action: PayloadAction<CanonicalItem | null>) => {
      state.currentItem = action.payload;
    },

    /**
     * 添加规范数据项
     */
    addItem: (state, action: PayloadAction<CanonicalItem>) => {
      state.items.unshift(action.payload);
    },

    /**
     * 更新规范数据项
     */
    updateItem: (state, action: PayloadAction<Partial<CanonicalItem> & { id: string }>) => {
      const index = state.items.findIndex(item => item.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = { ...state.items[index], ...action.payload };
      }
    },

    /**
     * 删除规范数据项
     */
    removeItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },

    /**
     * 清除错误
     */
    clearError: state => {
      state.error = undefined;
    },

    /**
     * 重置状态
     */
    resetCanonical: state => {
      state.items = [];
      state.currentItem = null;
      state.loading = false;
      state.transforming = false;
      state.error = undefined;
      state.validationResults = {};
    },
  },
  extraReducers: builder => {
    builder
      // 数据转换处理
      .addCase(transformData.pending, state => {
        state.transforming = true;
        state.error = undefined;
      })
      .addCase(transformData.fulfilled, (state, action) => {
        state.transforming = false;
        const newItem: CanonicalItem = {
          id: `item_${Date.now()}`,
          source: action.payload.source,
          canonical: action.payload.canonical,
          schema: action.payload.schema,
          status: 'transformed',
          timestamp: new Date().toISOString(),
        };
        state.items.unshift(newItem);
        state.currentItem = newItem;
        state.error = undefined;
      })
      .addCase(transformData.rejected, (state, action) => {
        state.transforming = false;
        state.error = action.payload as string;
      })

      // 数据验证处理
      .addCase(validateCanonical.pending, state => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(validateCanonical.fulfilled, (state, action) => {
        state.loading = false;
        state.validationResults = action.payload;
        state.error = undefined;
      })
      .addCase(validateCanonical.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // 获取数据列表处理
      .addCase(fetchCanonicalItems.pending, state => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(fetchCanonicalItems.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = undefined;
      })
      .addCase(fetchCanonicalItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

/**
 * 导出 actions
 */
export const { setCurrentItem, addItem, updateItem, removeItem, clearError, resetCanonical } =
  canonicalSlice.actions;

/**
 * 导出 reducer
 */
export default canonicalSlice.reducer;
