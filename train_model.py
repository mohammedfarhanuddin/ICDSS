import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.impute import SimpleImputer
import joblib
import time

def train_and_save_model():
    print("Loading Big Data Pipeline & ML Model...")
    start_time = time.time()
    
    # 1. Load Data
    df = pd.read_csv('heart_75k.csv').drop(columns=['id'])

    # 2. Preprocess Data
    X = df.drop(columns=['num'])
    y = (df['num'] > 0).astype(int) 

    num_cols = X.select_dtypes(include=np.number).columns
    cat_cols = X.select_dtypes(include=['object', 'bool']).columns

    num_imputer = SimpleImputer(strategy='median')
    X_num = pd.DataFrame(num_imputer.fit_transform(X[num_cols]), columns=num_cols)

    cat_imputer = SimpleImputer(strategy='most_frequent')
    X_cat = pd.DataFrame(cat_imputer.fit_transform(X[cat_cols]), columns=cat_cols)

    for col in cat_cols:
        X_cat[col] = LabelEncoder().fit_transform(X_cat[col])

    X_preprocessed = pd.concat([X_num, X_cat], axis=1)
    feature_columns = X_preprocessed.columns.tolist() 

    # 3. Train Model
    print("Training RandomForestClassifier...")
    rf_model = RandomForestClassifier(n_estimators=100, max_depth=10, min_samples_split=25, random_state=42)
    rf_model.fit(X_preprocessed, y)
    
    # 4. Save Model and Feature Columns
    print("Saving model to rf_model_v2.pkl...")
    joblib.dump({
        'model': rf_model,
        'feature_columns': feature_columns
    }, 'rf_model_v2.pkl')
    
    print(f"Success! Training and saving took {time.time() - start_time:.2f} seconds.")

if __name__ == '__main__':
    train_and_save_model()
