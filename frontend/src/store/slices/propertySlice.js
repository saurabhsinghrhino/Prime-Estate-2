import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  properties: [],
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalResults: 0,
  },
  selectedProperty: null,
  loading: false,
  error: null,
};

// Fetch all properties with queries
export const fetchProperties = createAsyncThunk(
  'properties/fetchAll',
  async (queryParams = {}, thunkAPI) => {
    try {
      // Build query string
      const params = new URLSearchParams();
      Object.keys(queryParams).forEach((key) => {
        if (queryParams[key] !== undefined && queryParams[key] !== null && queryParams[key] !== '') {
          params.append(key, queryParams[key]);
        }
      });
      const response = await axios.get(`/api/properties?${params.toString()}`);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch properties';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Fetch single property details
export const fetchPropertyById = createAsyncThunk(
  'properties/fetchById',
  async (id, thunkAPI) => {
    try {
      const response = await axios.get(`/api/properties/${id}`);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to fetch property details';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Add property (Multipart form upload)
export const addProperty = createAsyncThunk(
  'properties/add',
  async (formData, thunkAPI) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };
      const response = await axios.post('/api/properties', formData, config);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to add property listing';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Update property
export const updateProperty = createAsyncThunk(
  'properties/update',
  async ({ id, formData }, thunkAPI) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };
      const response = await axios.put(`/api/properties/${id}`, formData, config);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to update property';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

// Delete property
export const deletePropertyListing = createAsyncThunk(
  'properties/delete',
  async (id, thunkAPI) => {
    try {
      await axios.delete(`/api/properties/${id}`);
      return id;
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to delete listing';
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const propertySlice = createSlice({
  name: 'properties',
  initialState,
  reducers: {
    clearPropertyError: (state) => {
      state.error = null;
    },
    clearSelectedProperty: (state) => {
      state.selectedProperty = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch All
      .addCase(fetchProperties.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.properties = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchProperties.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Single
      .addCase(fetchPropertyById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPropertyById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedProperty = action.payload.data;
      })
      .addCase(fetchPropertyById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add
      .addCase(addProperty.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addProperty.fulfilled, (state, action) => {
        state.loading = false;
        state.properties.unshift(action.payload.data);
      })
      .addCase(addProperty.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update
      .addCase(updateProperty.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProperty.fulfilled, (state, action) => {
        state.loading = false;
        state.properties = state.properties.map((p) =>
          p._id === action.payload.data._id ? action.payload.data : p
        );
        if (state.selectedProperty?._id === action.payload.data._id) {
          state.selectedProperty = action.payload.data;
        }
      })
      .addCase(updateProperty.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete
      .addCase(deletePropertyListing.fulfilled, (state, action) => {
        state.properties = state.properties.filter((p) => p._id !== action.payload);
      });
  },
});

export const { clearPropertyError, clearSelectedProperty } = propertySlice.actions;
export default propertySlice.reducer;
